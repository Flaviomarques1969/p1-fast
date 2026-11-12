// ============================================================================
// curva-inteira-tela.js — SÓ DESENHO do componente «Curva inteira» da aba Ponto ideal (TV do navegador), 10/11/2026.
// A conta mora em cerebro/cerebro-curva-inteira.js (analisarCurvaInteira); aqui nenhuma conta de pista: só escala de
// gráfico e texto. Devolve o HTML que ocupa o lugar da grade da aba (mesmas classes .pix-* da casa).
//   htmlCurvaInteira(C, iSel, ctx)   ctx = { mapa: { d, transform, vb, aplicar(x, y) → [gx, gy] } | null, feita?: volta }
//
// ARRANJO (Flávio 10/11 15h1x: «não deveríamos ver bem grande o formato da frenagem realizada em gráfico (pressão -
// força) aplicadas e o ideal para aquela curva?»; 10/11 16h05: «formato da freada é melhor ver na vertical e como uma
// barra que engrossa e emagrece conforme a pressão. igual aos jogos de corrida de videogame.»):
//   ESQUERDA (a coluna larga) = FORMATO DA FREADA da curva escolhida: duas BARRAS EM PÉ na mesma escala — o carro sobe a
//     tela (linha de entrada embaixo) e a LARGURA da barra em cada metro é a força de freada (G do RaceBox; pressão de
//     pedal não vem na gravação). Verde = a MELHOR (a passagem dele de menor custo); laranja = a FEITA (a comparada
//     mais recente; os botões trocam), com o contorno tracejado da melhor por cima. PISOU · PICO · SOLTOU são riscos
//     que cortam a barra, com o metro, a força e a velocidade ao lado. Embaixo: o IDEAL TEÓRICO da curva e a tabela
//     melhor × feita × diferença.
//     O gráfico deitado (força × metros, com a velocidade no mesmo eixo e as outras comparadas ao fundo) que esta
//     barra substituiu está nos commits c16aa437f e 0957c5ece.
//   NOME (Flávio 10/11 15h48, na janela do Ponto ideal: «ponto ideal é um ponto teórico», não «o melhor ponto já passado
//     pelo piloto»): a barra verde é uma passagem REAL dele e por isso se chama MELHOR — nunca «ideal». O IDEAL TEÓRICO
//     (painel p1fast-ponto-ideal-teorico-1551 = A) é um PONTO calculado pelo Ponto ideal — G lateral no miolo + saída
//     do topo da curva G × saída, com no mínimo 5 voltas válidas — e aparece numa linha dourada própria (`t.ideal`):
//     os números quando já vale; «aprendendo: n de 5» ou «ainda não formam um topo» quando não.
//   3D (Flávio 10/11 ~16h55: «e até colocar o gráfico de formato da freada em 3D ultra premium. Resgata também o painel
//     de rolagem e faz ele também ultra premium»): a barra virou um SÓLIDO DE REVOLUÇÃO em pé dentro de um tubo de vidro
//     — o raio em cada metro é a força (a mesma forma `fs` do pacote, sem perspectiva que deforme a leitura); a MELHOR é
//     uma casca de vidro verde em volta; anéis na altura de PISOU · PICO · SOLTOU dão o volume.
//   DIREITA = em cima «Onde o tempo vaza» (soma da volta + as 3 maiores perdas com a leitura + a curva escolhida com
//     as 3 pernas dela); embaixo, grande, o painel «ROLAGEM · onde focar» (o ranking da Frenagem que o Ponto ideal
//     repassa: `C.rolagem`). Na TV 16:9 do box a coluna tem ~530 px: para a rolagem caber grande saíram desta tela o
//     mapa pequeno das pernas (com 140 px de altura a letra das etiquetas caía para 8 px), o gráfico «Tempo perdido (s)»
//     acumulado e o cartão «O pedaço que mais custa» — os três estão no commit 7272d0731; o conteúdo do cartão (as 3
//     pernas, o pedaço que mais custa, a leitura e a ressalva observação × regra) ficou no bloco «curva escolhida».
//   FORMA | TEMPO (Flávio 11/11 11h2x, «sim» à proposta): dois botões no alto da caixa (slot fixo) trocam o palco. FORMA = o
//     sólido em pé (acima), agora na forma da mediana de 5 leituras; TEMPO = a LINHA DO TEMPO da freada: a força em
//     décimos de segundo (repasse do `tempo` da Frenagem), melhor e feita ALINHADAS no «tirou o pé», com os marcos TIROU O
//     PÉ (inferido) · TOQUE · PISOU · PICO · SOLTOU em segundos. As duas vistas vão no HTML; o botão só troca qual aparece
//     (atributo data-ci-vista na caixa), sem a TV repintar — o play da outra janela encaixa por cima do palco da FORMA.
// Os gráficos ENCHEM a caixa em qualquer proporção de tela (TV 16:9, janela larga): linhas num SVG esticado (traço que
// não engrossa), textos e marcos em HTML por cima, posicionados em %.
// Cores da casa: verde #3FE08C = a passagem de menor custo (a melhor dele); laranja #FF8C42 = as passagens comparadas e o
// tempo perdido; dourado = seleção; VERMELHO #FF5A4E = só o ideal teórico (Flávio 10/11 ~17h, na janela do Ponto ideal:
// «a cor tem de ser vermelha»; a mesma cor PI_IDEAL de lá). Rolagem: as cores de nível do painel do Ponto ideal
// (verde = troca de pedal · dourado = atenção · salmão = perda). Sem emoji.
// ============================================================================

const VERDE = '#3FE08C', LARANJA = '#FF8C42', OURO = '#D4AF37', IDEAL = '#FF5A4E', T1 = '#F5F0E0', T2 = 'rgba(245,240,224,.62)', T3 = 'rgba(245,240,224,.38)', FUNDO = '#02030A';
const MONO = "'JetBrains Mono','SF Mono',Menlo,monospace";
const NIVEL = { normal: '#3FE08C', atencao: '#D4AF37', perda: '#FF8A7A' };
const NIVEL_NOME = { normal: 'troca de pedal', atencao: 'atenção', perda: 'perda' };
// as tintas do sólido, da sombra ao brilho (a luz vem da esquerda, de frente)
const TINTA = {
  feita: { sombra: '#4A1F08', base: '#B4501A', meio: '#FF8C42', claro: '#FFB781', luz: '#FFEBDA' },
  melhor: { sombra: '#0A4629', base: '#1B9656', meio: '#3FE08C', claro: '#93F2C1', luz: '#E8FFF3' },
};
const ROTULO_CURTO = { freada: 'FREADA', meio: 'MEIO', saida: 'SAÍDA' };
const NOME_PERNA = { freada: 'freada', meio: 'meio', saida: 'saída + reta' };
const PERNAS = ['freada', 'meio', 'saida'];
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');
/** +0,70 / −0,09 (sinal sempre; menos tipográfico) */
const sg = (v, casas) => (v < 0 ? '−' : '+') + n(v, casas);
const curto = (nome) => String(nome || '').replace(/^CURVA\s+(DA\s+|DO\s+)?/i, '');
const corDaPerda = (s, igualS) => (s > igualS ? LARANJA : s < -igualS ? VERDE : T2);

// A volta escolhida nos botões «FEITA» (null = a comparada mais recente, que é o que a conta manda). O botão leva também
// data-volta, que a TV já entende (guarda a volta e repinta na hora); aqui só se anota qual foi, antes de a TV repintar.
let feitaEscolhida = null;
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-ci-feita]') : null;
    if (b) feitaEscolhida = Number(b.getAttribute('data-ci-feita'));
  }, true);
}

// FORMA | TEMPO: qual vista do Formato da freada está na tela. O clique troca o atributo da própria caixa (as duas vistas já
// estão no HTML) e anota aqui, para a próxima repintura da TV abrir na mesma vista.
export const VISTAS = Object.freeze(['forma', 'tempo']);
let vistaFreada = 'forma';
export function vistaDaFreada(v) { if (VISTAS.includes(v)) vistaFreada = v; return vistaFreada; }
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-ci-vista]') : null;
    if (!b) return;
    vistaDaFreada(b.getAttribute('data-ci-vista'));
    const cx = b.closest('[data-ci="freada"]');
    if (cx) {
      cx.setAttribute('data-ci-vendo', vistaFreada);
      for (const x of cx.querySelectorAll('[data-ci-vista]')) { const on = x.getAttribute('data-ci-vista') === vistaFreada; x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    }
  }, true);
}

// OS BOTÕES «5 melhores» e «5 últimas» (Flávio 10/11 ~21h45, ao ver a tela única: «está excelente. mas ficou faltando o botão
// dos últimos 5 passagens e as 5 melhores passagens com a possibilidade de aplicar os dois. sendo que nos último 5 sempre fica
// a referência da melhor passagem.»): liga e desliga, os dois juntos possíveis, e valem para as 3 peças da coluna do meio
// (onde freou × quanto custou · curva rápida × saída forte · as passagens).
//   os dois ligados  = a tela aprovada (abre assim): as 5 melhores e as últimas que não estão nelas;
//   só «5 melhores»  = as 5 melhores;
//   só «5 últimas»   = as 5 últimas e, SEMPRE, a melhor passagem em verde como referência (a 1ª coluna da faixa).
// A FEITA do sólido continua nas 3 peças em qualquer combinação (a volta que está sendo olhada). Nunca os dois desligados:
// clicar no único ligado não o desliga (o mesmo comportamento das camadas antigas). A cor de cada volta não muda com o botão:
// branca = das 5 melhores, azul vazada = fora delas. É só filtro de EXIBIÇÃO: as listas (5 melhores, 5 últimas, a melhor) e os
// enquadramentos de cada uma vêm prontos do pacote do Ponto ideal (cerebro-frenagem-custo.js). Os botões ficam no alto da
// visão, ao lado das curvas, onde as camadas antigas ficavam («o mesmo botão das curvas, separado por um filete»); quem guarda
// o estado é a TV (`ctx.modo`), como a curva escolhida — aqui moram a regra e o desenho.
export const MODO_PADRAO = Object.freeze({ cinco: true, ultimas: true });
const modoDe = (m) => {
  const c = !!(m && m.cinco != null ? m.cinco : true), u = !!(m && m.ultimas != null ? m.ultimas : true);
  return c || u ? { cinco: c, ultimas: u } : { cinco: true, ultimas: true };
};
/** o clique num dos botões: troca aquele botão, menos quando ele é o único ligado */
export function alternarModo(modo, qual) {
  const m = modoDe(modo);
  if (qual !== 'cinco' && qual !== 'ultimas') return m;
  const nv = { ...m, [qual]: !m[qual] };
  return nv.cinco || nv.ultimas ? nv : m;
}
/** os 2 botões, com as classes da casa (as mesmas dos botões das curvas, depois de um filete) */
export function botoesDasVoltas(modo) {
  const m = modoDe(modo);
  return '<div class="frx-trechos pix-modo" data-pix="modo-voltas">' + [['cinco', '5 melhores'], ['ultimas', '5 últimas']].map(([q, rot]) =>
    '<button type="button" data-ci-modo="' + q + '" aria-pressed="' + (m[q] ? 'true' : 'false') + '" class="' + (m[q] ? 'sel' : '') + '">' + rot + '</button>').join('') + '</div>';
}

// ── peças do desenho que enche a caixa: fração 0–1 → SVG (0–1000) ou HTML (%) ──
const sx = (f) => (f * 1000).toFixed(1);
const pc = (f) => (f * 100).toFixed(2) + '%';
const NS = ' vector-effect="non-scaling-stroke"';

/** quem é a melhor (a passagem de menor custo) e quem é a feita nesta curva */
function papeis(t, feitaPedida) {
  const fr = t.freada, melhor = fr.passagens.find(p => p.ref), comps = fr.passagens.filter(p => !p.ref);
  const feita = comps.find(p => p.volta === feitaPedida) || comps.find(p => p.volta === fr.feita) || comps[comps.length - 1] || null;
  return { fr, melhor, comps, feita };
}

// ── O PALCO DA FREADA (Flávio 10/11 16h05: «na vertical e como uma barra que engrossa e emagrece conforme a pressão,
// igual aos jogos de corrida de videogame»; 10/11 ~17h, ao ver a 1ª versão: «nossa que gráfico horrível. esqueça o padrão
// da tela gráfico que vc escolheu... faça algo premium») — só escala de desenho e texto, nenhuma conta de pista ──
const FOLGA_DEPOIS_M = 20;   // a barra acaba 20 m depois do «soltou» mais tardio das passagens da curva (o resto da janela é curva, não freada)
const MEIA = 0.47;           // meia largura da barra no topo da escala, em fração da largura do trilho: o trilho inteiro (94%) = o topo da escala (G)
const FINO = 0.012;          // força (G) abaixo da qual a barra não tem corpo (menos de 1 px): ali ela fecha em ponta
const AFASTA = 0.25;         // folga mínima entre dois números de marco do mesmo lado (fração da altura da área medida)
const MARCO_DE = 0.12, MARCO_ATE = 0.88;   // faixa da altura do palco onde um número de marco pode ficar
const ANEL_FOLGA = 0.03;     // o anel do marco passa 3% da largura do tubo por fora do sólido
const ACHATA = 0.15;         // achatamento dos arcos do sólido no desenho esticado (≈ elipse 100:24 na tela)

// O estilo da caixa viaja com ela (a caixa larga as classes .pix-* da casa por ordem dele). Tamanhos em cqw: a letra e o
// trilho acompanham a largura da própria caixa (TV 16:9 do box ≈ 650 px; janela larga ≈ 980 px).
const ESTILO = '<style data-ci="estilo">' +
  ".cif{container-type:inline-size;position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;padding:14px 20px 11px;border-radius:14px;overflow:hidden;" +
    "background:radial-gradient(70% 60% at 50% 42%,rgba(255,140,66,.055),rgba(255,140,66,0) 72%),linear-gradient(180deg,#0D0F15 0%,#06070B 100%);" +
    "border:1px solid rgba(245,240,224,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.055);font-family:'Inter','Helvetica Neue',sans-serif;font-variant-numeric:tabular-nums;color:" + T1 + "}" +
  ".cif[data-ci-feita-volta='']{background:radial-gradient(70% 60% at 50% 42%,rgba(63,224,140,.05),rgba(63,224,140,0) 72%),linear-gradient(180deg,#0D0F15 0%,#06070B 100%)}" +
  ".cif-topo{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:9px}" +
  ".cif-tit{font-size:11.5px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:" + T2 + ";white-space:nowrap}" +
  ".cif-tit b{font-weight:700;color:" + T1 + ";margin-left:12px;letter-spacing:.12em}" +
  ".cif-nota{font-size:11.5px;color:" + T3 + ";white-space:nowrap}" +
  ".cif-grade{display:grid;--tw:clamp(168px,29cqw,240px);grid-template-columns:minmax(0,1fr) var(--tw) minmax(0,1fr);--vao:clamp(24px,6cqw,72px)}" +
  ".cif-quem{align-items:start;margin-bottom:4px}" +
  ".cif-lado{display:flex;align-items:center;gap:8px;white-space:nowrap;min-height:26px}.cif-lado.e{justify-content:flex-end;padding-right:calc(var(--vao) + 8px)}.cif-lado.d{padding-left:calc(var(--vao) + 8px)}" +
  // nome FEITA + botões das voltas: em dia de pista são 5 voltas comparadas e não cabem numa linha na TV 16:9 (medido 10/11:
  // 3 botões 110 px fora da caixa) → o nome e os botões correm no MESMO fluxo e quebram em linhas equilibradas (FEITA V26 V27 /
  // V28 V29 V30), nunca um botão sozinho na ponta; quando cabe numa linha, fica no mesmo lugar de antes (medido: 0 px de diferença)
  ".cif-lado.d{display:block;white-space:normal;text-wrap:balance;font-size:0;line-height:0;padding-top:1.5px;margin-bottom:-5px}" +
  ".cif-lado.d>*{vertical-align:top;margin:0 8px 5px 0}.cif-lado.d>.cif-id{height:23px}" +
  ".cif-id{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;letter-spacing:.2em;color:var(--c)}" +
  ".cif-id i{width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}" +
  ".cif-id b{font:600 13px " + MONO + ";letter-spacing:0;color:" + T1 + "}" +
  ".cif-v{font:600 12.5px " + MONO + ";padding:3px 11px;border-radius:999px;cursor:pointer;border:1px solid rgba(245,240,224,.15);background:transparent;color:" + T2 + "}" +
  ".cif-v.sel{border-color:rgba(255,140,66,.6);background:rgba(255,140,66,.15);color:#FFB886}" +
  ".cif-escala{display:flex;align-items:center;align-self:end;min-height:26px;gap:8px;padding:0 3%;font:500 11.5px " + MONO + ";color:" + T2 + ";white-space:nowrap}" +
  ".cif-escala i{flex:1;height:7px;border-bottom:1px solid rgba(245,240,224,.22)}.cif-escala i:first-child{border-left:1px solid rgba(245,240,224,.22)}.cif-escala i:last-child{border-right:1px solid rgba(245,240,224,.22)}" +
  // o palco é a régua das letras dos marcos: cqw = largura do palco (a mesma da caixa), cqh = ALTURA do palco — na janela
  // larga e baixa a letra obedece à altura, senão os 3 números de um lado encostam um no outro
  ".cif-palco{flex:1 1 0;min-height:0;container-type:size}" +
  ".cif-col,.cif-trilho{position:relative;min-width:0;min-height:0}" +
  // a área medida (a mesma nas 3 colunas do palco): folga em cima e embaixo = meia boca do tubo (+ o nome ENTRADA embaixo)
  ".cif-area{position:absolute;left:0;right:0;top:calc(var(--tw)*.085 + 2px);bottom:calc(var(--tw)*.085 + 18px)}" +
  // o tubo de vidro: cilindro visto de frente, um pouco de cima (bocas em elipse), com o piso refletindo a cor do sólido
  ".cif-tubo,.cif-vidro{position:absolute;left:0;right:0;top:calc(var(--tw)*-.085);bottom:calc(var(--tw)*-.085);border-radius:50%/calc(var(--tw)*.085);pointer-events:none}" +
  ".cif-tubo{border:1px solid rgba(245,240,224,.10);box-shadow:inset 0 0 40px rgba(0,0,0,.7);" +
    "background:linear-gradient(90deg,rgba(255,255,255,.075) 0,rgba(255,255,255,.015) 9%,rgba(255,255,255,0) 24%,rgba(255,255,255,0) 76%,rgba(255,255,255,.012) 91%,rgba(255,255,255,.055) 100%),linear-gradient(180deg,rgba(245,240,224,.045),rgba(245,240,224,.01) 30%,rgba(0,0,0,.22))}" +
  ".cif-vidro{background:linear-gradient(90deg,rgba(255,255,255,0) 4%,rgba(255,255,255,.11) 8%,rgba(255,255,255,.03) 12%,rgba(255,255,255,0) 19%,rgba(255,255,255,0) 88%,rgba(255,255,255,.05) 93%,rgba(255,255,255,0) 97%)}" +
  ".cif-boca,.cif-piso,.cif-aro{position:absolute;left:0;right:0;height:calc(var(--tw)*.17);border-radius:50%;pointer-events:none}" +
  ".cif-boca{top:calc(var(--tw)*-.085);border:1px solid rgba(245,240,224,.20);background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,.5),rgba(0,0,0,.15) 60%,rgba(255,255,255,.03) 100%)}" +
  ".cif-piso{bottom:calc(var(--tw)*-.085);border:1px solid rgba(245,240,224,.07);background:radial-gradient(ellipse at 50% 50%,color-mix(in srgb,var(--c) 34%,transparent),transparent 72%)}" +
  ".cif-aro{transform:translateY(-50%);border:1px solid rgba(245,240,224,.07)}.cif-aro.ent{border-color:rgba(245,240,224,.42);box-shadow:0 0 12px rgba(245,240,224,.12)}" +
  ".cif-svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}" +
  ".cif-brilho{filter:blur(18px);opacity:.55}" +
  // anel do marco: uma elipse em volta do sólido — a metade de trás por baixo dele, a da frente por cima (é o que dá o volume)
  ".cif-anel{position:absolute;left:50%;aspect-ratio:100/24;transform:translate(-50%,-50%);border-radius:50%;border:1.5px solid var(--c);pointer-events:none}" +
  ".cif-anel.t{clip-path:inset(-3px -3px 50% -3px);opacity:.34}.cif-anel.f{clip-path:inset(50% -3px -3px -3px)}" +
  ".cif-pt{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:" + FUNDO + ";border:2px solid var(--c);box-shadow:0 0 8px var(--c)}" +
  // VÃO PÉ → FREIO (11/11): a placa dos metros FORA do tubo, na parede do lado da passagem, na altura da faixa listrada
  ".cif-vao{position:absolute;transform:translate(calc(-100% - 7px),-50%);z-index:3;display:flex;flex-direction:column;align-items:center;padding:3px 8px 4px;border-radius:9px;" +
    "background:rgba(2,3,10,.82);border:1px solid var(--c);box-shadow:0 0 10px rgba(0,0,0,.6);white-space:nowrap;pointer-events:none}" +
  ".cif-vao.d{transform:translate(7px,-50%)}" +
  ".cif-vao b{font:700 19px/1 'Inter','Helvetica Neue',sans-serif;letter-spacing:-.025em;color:" + T1 + "}" +
  ".cif-vao b i{font-style:normal;font-weight:500;font-size:11px;margin-left:2px;color:" + T2 + "}" +
  ".cif-vao small{font:700 9px/1.2 'Inter','Helvetica Neue',sans-serif;letter-spacing:.14em;color:var(--c);margin-top:2px}" +
  ".cif-ent{position:absolute;left:0;right:0;margin-top:calc(var(--tw)*.085 + 3px);text-align:center;font-size:10.5px;font-weight:600;letter-spacing:.24em;color:" + T3 + "}" +
  ".cif-fio{position:absolute;background:var(--c);opacity:.5}.cif-fio.h{height:1px;width:var(--vao)}.cif-fio.v{width:1px}" +
  ".cif-col.e .cif-fio.h{right:0}.cif-col.e .cif-fio.v{right:var(--vao)}.cif-col.d .cif-fio.h{left:0}.cif-col.d .cif-fio.v{left:var(--vao)}" +
  // os números dos marcos nas BEIRADAS da caixa (Flávio 11/11 ~13h: «bota eles alinhados [...] um na esquerda e outro na
  // direita» — os da melhor encostados na esquerda, os da feita na direita) e o fio continua até o número (o traço que
  // completa a linha do lado do tubo); o espaço colado no tubo fica livre para a força ao vivo do play
  ".cif-m{position:absolute;transform:translateY(-50%);white-space:nowrap;display:grid}" +
  ".cif-col.e .cif-m{left:0;right:var(--vao);text-align:left;grid-template-columns:auto minmax(0,1fr)}.cif-col.d .cif-m{right:0;left:var(--vao);text-align:right;grid-template-columns:minmax(0,1fr) auto}" +
  ".cif-col.e .cif-m>*{grid-column:1}.cif-col.d .cif-m>*{grid-column:2}" +
  ".cif-m::after{content:'';grid-row:1/span 3;align-self:center;height:1px;background:var(--c);opacity:.5}.cif-col.e .cif-m::after{grid-column:2;margin-left:14px}.cif-col.d .cif-m::after{grid-column:1;margin-right:14px}" +
  ".cif-m small{display:block;font-size:clamp(10.5px,min(1.2cqw,3cqh),12.5px);line-height:1.2;font-weight:700;letter-spacing:.22em;color:var(--c)}" +
  ".cif-m b{display:block;font-size:clamp(24px,min(3.7cqw,8.9cqh),40px);line-height:1.08;font-weight:700;letter-spacing:-.025em;color:" + T1 + "}" +
  ".cif-m.pico b{font-size:clamp(31px,min(5cqw,11.9cqh),56px);line-height:1.02}" +
  ".cif-m b i{font-style:normal;font-size:.42em;font-weight:500;letter-spacing:0;color:" + T2 + ";margin-left:.28em}" +
  ".cif-m em{display:block;font-style:normal;font-size:clamp(12px,min(1.4cqw,3.5cqh),14.5px);line-height:1.2;color:" + T2 + "}" +
  ".cif-so{position:absolute;left:calc(var(--vao) + 10px);right:0;top:42%;font-size:12.5px;line-height:1.4;color:" + T3 + "}" +
  ".cif-dif{margin-top:8px}" +
  ".cif-dif-t{font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:" + T3 + ";white-space:nowrap;margin-bottom:5px}.cif-dif-t b{font:700 12px " + MONO + ";letter-spacing:0}" +
  ".cif-dif-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid rgba(245,240,224,.085)}" +
  ".cif-n{padding:7px 0 0 clamp(10px,1.5cqw,16px);border-left:1px solid rgba(245,240,224,.085);white-space:nowrap;min-width:0}.cif-n:first-child{border-left:0;padding-left:0}" +
  ".cif-n small{display:block;font-size:clamp(10.5px,1.15cqw,11.5px);font-weight:600;letter-spacing:.2em;color:" + T2 + "}" +
  ".cif-n b{display:block;font-size:clamp(21px,2.75cqw,29px);line-height:1.18;font-weight:700;letter-spacing:-.02em;color:" + T1 + "}" +
  ".cif-n b i{font-style:normal;font-size:.5em;font-weight:500;letter-spacing:0;color:" + T2 + ";margin-left:.3em}" +
  ".cif-n b.q{font-weight:500;color:" + T2 + ";letter-spacing:0;font-size:clamp(17px,2.1cqw,22px);line-height:1.5}" +
  ".cif-n em{display:block;font:500 12px " + MONO + ";font-style:normal;color:" + T3 + "}.cif-n em u{text-decoration:none}" +
  ".cif-ideal{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 16px;margin-top:8px;padding-top:6px;border-top:1px solid rgba(245,240,224,.085);font-size:12.5px;color:" + T2 + "}" +
  ".cif-ideal>b{font-size:11px;font-weight:700;letter-spacing:.2em;color:" + IDEAL + ";white-space:nowrap}.cif-ideal span{white-space:nowrap}.cif-ideal span b{font:700 13px " + MONO + ";color:" + T1 + "}" +
  ".cif-pe{margin-top:5px;font-size:11px;line-height:1.35;color:" + T3 + "}" +
  // ── coluna da direita: as duas caixas premium (onde o tempo vaza · rolagem) ──
  ".cif-dir{min-width:0;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr);gap:12px}" +
  ".cif.cif-b{padding:12px 18px 10px;background:linear-gradient(180deg,#0D0F15 0%,#06070B 100%)}" +
  ".cif-b .cif-topo{margin-bottom:7px}" +
  ".cif-res{display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,1fr);gap:clamp(16px,4cqw,30px);align-items:start}" +
  ".cif-rot{font-size:10.5px;font-weight:600;letter-spacing:.18em;line-height:1.35;text-transform:uppercase;color:" + T3 + "}" +
  ".cif-total{font-size:clamp(34px,7.6cqw,50px);line-height:1.1;font-weight:700;letter-spacing:-.03em;white-space:nowrap}" +
  ".cif-total i{font-style:normal;font-size:.42em;font-weight:500;letter-spacing:0;margin-left:.22em;color:" + T2 + "}" +
  ".cif-sub{font-size:11.5px;color:" + T3 + "}" +
  ".cif-split{display:flex;height:6px;border-radius:3px;overflow:hidden;margin:7px 0 8px;background:rgba(245,240,224,.06)}.cif-split i{display:block}" +
  ".cif-leg{font-size:12.5px;line-height:1.5;color:" + T2 + "}.cif-leg span{display:flex;align-items:baseline;white-space:nowrap}" +
  ".cif-leg span i{flex:none;width:7px;height:7px;border-radius:2px;margin-right:7px}.cif-leg b{margin-left:auto;font-weight:600;color:" + T1 + "}" +
  ".cif-foco,.cif-esc{padding:4px 0 4px 9px;margin-left:-11px;cursor:pointer;border-top:1px solid rgba(245,240,224,.07);border-left:2px solid transparent}" +
  ".cif-foco{display:grid;grid-template-columns:12px minmax(0,1fr) auto auto;gap:0 8px;align-items:baseline}" +
  ".cif-foco.sel,.cif-esc{border-left-color:" + OURO + ";background:linear-gradient(90deg,rgba(212,175,55,.11),rgba(212,175,55,0) 72%)}" +
  ".cif-foco>span{font-size:11.5px;color:" + T3 + "}" +
  ".cif-foco>b,.cif-esc-t b{font-size:13px;font-weight:700;letter-spacing:.05em;color:" + T1 + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cif-foco.sel>b,.cif-esc-t b{color:#E8C766}" +
  ".cif-foco>em{font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.16em;color:" + LARANJA + "}" +
  ".cif-foco>strong{font-size:14px;font-weight:700;text-align:right;white-space:nowrap;color:" + LARANJA + "}.cif-foco>strong i{font-style:normal;font-size:.8em;font-weight:500;margin-left:.2em}" +
  ".cif-foco>p,.cif-esc>p{margin:0;font-size:12.5px;line-height:1.25;color:" + T2 + ";display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.cif-foco>p{grid-column:2 / 5}" +
  // a curva escolhida: slot fixo (o nome, as 3 pernas, 2 linhas de leitura e a ressalva) — trocar de curva não mexe no arranjo
  ".cif-esc{margin-top:2px}.cif-esc-t{display:flex;align-items:baseline;gap:9px}" +
  ".cif-esc-p{display:flex;flex-wrap:wrap;gap:0 13px;font-size:12.5px;line-height:1.45;color:" + T2 + "}.cif-esc-p span{white-space:nowrap}.cif-esc-p b{font-weight:600;color:" + T1 + "}" +
  ".cif-esc-p span.elo{color:" + LARANJA + "}.cif-esc-p span.elo b{font-weight:700;color:" + LARANJA + "}" +
  ".cif-esc>p{height:2.5em}.cif-esc>small{display:block;font-size:11px;line-height:1.3;color:" + T3 + "}" +
  // ── rolagem: uma linha por curva (maior rolagem em cima), tubo de vidro deitado com o líquido na cor do nível ──
  ".cif-rol-um{font-size:12px;color:" + T2 + ";white-space:nowrap}.cif-rol-um b{font-size:17px;font-weight:700;letter-spacing:-.01em;color:" + T1 + ";margin:0 .3em}.cif-rol-um b i{font-style:normal;font-size:.72em;font-weight:500;color:" + T2 + ";margin-left:.2em}" +
  ".cif-rol-g{flex:1 1 0;min-height:0;display:grid;grid-template-columns:13px minmax(78px,auto) minmax(0,1fr) minmax(62px,auto);column-gap:clamp(10px,2.4cqw,16px);align-items:center}" +
  ".cif-rol-l{display:contents;cursor:pointer}" +
  ".cif-rol-f{grid-column:1 / -1;align-self:stretch;margin:2px -9px;border-radius:8px}.cif-rol-l.sel .cif-rol-f{background:linear-gradient(90deg,rgba(212,175,55,.13),rgba(212,175,55,.03))}" +
  ".cif-rol-k{grid-column:1;font-size:11.5px;color:" + T3 + "}" +
  ".cif-rol-n{grid-column:2;font-size:clamp(12.5px,2.75cqw,15px);font-weight:700;letter-spacing:.05em;color:" + T1 + ";white-space:nowrap}.cif-rol-l.sel .cif-rol-n{color:#E8C766}" +
  ".cif-rol-t{grid-column:3;position:relative;height:13px;border-radius:7px;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(245,240,224,.045) 58%,rgba(245,240,224,.10));" +
    "box-shadow:inset 0 1px 2px rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.05)}" +
  ".cif-rol-t>i{position:absolute;left:0;top:0;bottom:0;min-width:6px;border-radius:7px;box-shadow:0 0 14px -2px var(--c);" +
    "background:linear-gradient(180deg,color-mix(in srgb,var(--c) 50%,#fff) 0,var(--c) 40%,color-mix(in srgb,var(--c) 52%,#000) 100%)}" +
  ".cif-rol-t>i::after{content:'';position:absolute;left:4px;right:4px;top:2px;height:2.5px;border-radius:2px;background:rgba(255,255,255,.5)}" +
  ".cif-rol-t>b{position:absolute;left:0;top:0;bottom:0;min-width:6px;border-radius:7px;background:repeating-linear-gradient(135deg,rgba(245,240,224,.20) 0 3px,rgba(245,240,224,.06) 3px 6px);box-shadow:inset 0 0 0 1px rgba(245,240,224,.16)}" +
  ".cif-rol-v small{font-size:.5em;font-weight:500;color:" + T3 + ";margin-left:.4em}.cif-rol-pe span b{display:inline-block;width:14px;height:7px;margin-right:5px;border-radius:3px;background:repeating-linear-gradient(135deg,rgba(245,240,224,.30) 0 3px,rgba(245,240,224,.08) 3px 6px)}" +
  ".cif-rol-t>u{position:absolute;top:-5px;bottom:-5px;width:2px;margin-left:-1px;border-radius:1px;background:#fff;box-shadow:0 0 7px rgba(255,255,255,.85)}" +
  ".cif-rol-v{grid-column:4;text-align:right;white-space:nowrap;font-size:clamp(16px,3.9cqw,22px);font-weight:700;letter-spacing:-.01em;color:var(--c)}.cif-rol-v i{font-style:normal;font-size:.74em;font-weight:500;margin-left:.22em;opacity:.75}" +
  ".cif-rol-v.q{font-size:11.5px;font-weight:500;letter-spacing:0;color:" + T3 + "}" +
  ".cif-rol-m{grid-column:3;position:relative;align-self:stretch;pointer-events:none}" +
  ".cif-rol-m>i{position:absolute;top:3px;bottom:0;width:0;border-left:1.5px dashed " + VERDE + ";opacity:.9}" +
  ".cif-rol-m>em{position:absolute;bottom:1px;transform:translateX(-50%);font-style:normal;font-size:11px;font-weight:600;color:" + VERDE + ";white-space:nowrap}" +
  // as voltas da curva marcada (embaixo do ranking, no mesmo quadro): V# · barra de fases · «custou X de Y s»
  ".cif-rv{flex:none;display:flex;flex-direction:column;margin-top:3px;padding-top:4px;border-top:1px solid rgba(245,240,224,.085)}" +
  ".cif-rv-t{display:flex;align-items:baseline;gap:6px;margin-bottom:2px;white-space:nowrap}.cif-rv-n{min-width:0;overflow:hidden;text-overflow:ellipsis}.cif-rv-t>em{flex:none;font-style:normal}.cif-rv-t .cif-rot b{color:#E8C766;font-weight:700}" +
  ".cif-rv-t.corte .cif-rv-k{display:none}.cif-rv-k{flex:none;margin-left:auto;display:flex;gap:0 9px;font-size:10.5px;color:" + T3 + ";white-space:nowrap}" +
  ".cif-rv-k i{display:inline-block;width:9px;height:7px;margin-right:4px;border-radius:2px}.cif-rv-k i.rolagem,.cif-rv-b>i.rolagem{background:repeating-linear-gradient(135deg,rgba(170,176,190,.45) 0 2px,rgba(170,176,190,.10) 2px 5px);box-shadow:inset 0 0 0 1px rgba(170,176,190,.45)}" +
  // com as voltas no quadro, o ranking aperta as linhas e a legenda de baixo fica numa linha só
  ".cif-b.com-voltas .cif-rol-g{--rl:12px}.cif-b.com-voltas .cif-rol-pe-o,.cif-b.com-voltas .cif-rol-pe [data-ci='rol-apontando']{display:none}.cif-b.com-voltas .cif-topo{margin-bottom:3px}" +
  ".cif-b.com-voltas .cif-rol-n{font-size:12.5px;line-height:1}.cif-b.com-voltas .cif-rol-v{font-size:15px;line-height:1}.cif-b.com-voltas .cif-rol-k{line-height:1}.cif-b.com-voltas .cif-rol-t{height:10px}.cif-rv-q{font-size:12px;color:" + T3 + ";padding:2px 0}" +
  ".cif-rv-g{min-height:0;display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:9px;align-items:center}" +
  ".cif-rv-v{font:600 11.5px " + MONO + ";color:" + T2 + ";white-space:nowrap}.cif-rv-v.u{color:#fff}" +
  ".cif-rv-p{font:600 9.5px/1 'Inter','Helvetica Neue',sans-serif;letter-spacing:.12em;font-style:normal;margin-right:6px;display:inline-block;min-width:68px}" +
  ".cif-rv-b{display:flex;align-items:center;height:var(--rv-b,10px)}.cif-rv-b>i{display:block;height:100%;flex:none;margin-right:1px;border-radius:2px}" +
  ".cif-rv-b>em{font-style:normal;font-size:10.5px;color:" + T3 + ";white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cif-rv-c{font-size:11.5px;white-space:nowrap;text-align:right}.cif-rv-c b{font:700 12.5px " + MONO + "}" +
  ".cif-rol-pe{display:flex;flex-wrap:wrap;gap:1px 14px;margin-top:3px;font-size:11px;line-height:1.35;color:" + T3 + "}.cif-rol-pe span{white-space:nowrap}" +
  ".cif-rol-pe span i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:5px}.cif-rol-pe span u{display:inline-block;width:2px;height:10px;margin-right:6px;vertical-align:-1px;background:#fff;text-decoration:none}" +
  // ── coluna do meio: as 3 peças da pisada, no padrão das caixas (quadro de vidro, pontos em esfera, cápsulas de líquido) ──
  ".cif-meio{min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1.06fr) minmax(0,1fr) auto;gap:12px}" +
  ".cif.cif-p{padding:11px 16px 9px}.cif-p .cif-topo{margin-bottom:4px}" +
  ".cif-pl{flex:1 1 0;min-height:0;position:relative}" +
  ".cif-pl-q{position:absolute;left:38px;right:12px;top:9px;bottom:20px;border-radius:6px;background:linear-gradient(180deg,rgba(245,240,224,.032),rgba(245,240,224,.006));box-shadow:inset 0 0 0 1px rgba(245,240,224,.065)}" +
  ".cif-pl-q.b{background:radial-gradient(62% 72% at 100% 0%,rgba(63,224,140,.11),rgba(63,224,140,0) 70%),linear-gradient(180deg,rgba(245,240,224,.032),rgba(245,240,224,.006))}" +
  ".cif-pl-q>svg{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:6px;overflow:hidden}" +
  ".cif-ey{position:absolute;right:100%;margin-right:7px;transform:translateY(-50%);font:500 10.5px " + MONO + ";line-height:12px;color:" + T3 + ";white-space:nowrap}.cif-ey.z{color:" + VERDE + "}" +
  ".cif-ey.u{font:600 9px 'Inter','Helvetica Neue',sans-serif;letter-spacing:.1em}" +
  ".cif-ex{position:absolute;top:100%;margin-top:4px;transform:translateX(-50%);font:500 10.5px " + MONO + ";line-height:12px;color:" + T3 + ";white-space:nowrap}" +
  ".cif-capx{position:absolute;top:0;bottom:0;width:0}" +
  ".cif-cap{position:absolute;left:-3px;width:6px;border-radius:3px;box-shadow:0 0 10px -2px var(--c);" +
    "background:linear-gradient(90deg,color-mix(in srgb,var(--c) 62%,#fff) 0,var(--c) 45%,color-mix(in srgb,var(--c) 60%,#000) 100%)}" +
  ".cif-pp{position:absolute;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;box-shadow:0 0 0 1.5px " + FUNDO + ",0 0 9px -1px var(--c);" +
    "background:radial-gradient(circle at 34% 30%,color-mix(in srgb,var(--c) 40%,#fff),var(--c) 58%,color-mix(in srgb,var(--c) 58%,#000))}" +
  ".cif-pp.ultima{background:" + FUNDO + ";box-shadow:inset 0 0 0 2px var(--c),0 0 0 1.5px " + FUNDO + "}" +
  ".cif-pp.melhor,.cif-pp.feita{width:14px;height:14px;margin:-7px 0 0 -7px;box-shadow:0 0 0 1.5px " + FUNDO + ",0 0 14px var(--c)}" +
  ".cif-pv{position:absolute;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy)));font:600 11.5px " + MONO + ";line-height:14px;white-space:nowrap;color:" + T2 + ";pointer-events:none}" +
  ".cif-pv.melhor,.cif-pv.feita,.cif-pv.ultima{color:var(--c)}.cif-pv.melhor,.cif-pv.feita{font-weight:700}" +
  ".cif-canto{position:absolute;right:8px;top:4px;font-size:10px;line-height:13px;font-weight:700;letter-spacing:.18em;color:" + VERDE + ";white-space:nowrap}" +
  ".cif-iso{position:absolute;bottom:2px;margin-left:4px;font:500 10px " + MONO + ";line-height:12px;color:" + T3 + ";white-space:nowrap}" +
  ".cif-idl.e{right:auto;left:10px}.cif-idl{position:absolute;right:16px;transform:translateY(calc(-50% + var(--dy)));font:700 11px " + MONO + ";line-height:13px;color:" + IDEAL + ";white-space:nowrap}" +
  ".cif-los{position:absolute;right:-5px;width:9px;height:9px;margin-top:-4.5px;transform:rotate(45deg);background:" + IDEAL + ";box-shadow:0 0 0 1.5px " + FUNDO + ",0 0 10px " + IDEAL + "}" +
  // as passagens deitadas: uma coluna por volta; todas as células de volta têm a MESMA cara, o papel é só a cor
  ".cif-tb .cif-topo{margin-bottom:5px;align-items:center;flex-wrap:wrap;row-gap:2px}" +
  ".cif-tg{display:grid;align-items:center;font:500 13px " + MONO + ";color:" + T1 + "}.cif-tg.denso{font-size:10px}.cif-tg.denso>.cif-tr{letter-spacing:.04em;padding-right:5px}.cif-tg.denso .cif-tr i{margin-left:.25em}" +
  ".cif-tg>*{min-width:0;text-align:right;padding:2.5px 0 2.5px 4px;white-space:nowrap;border-top:1px solid rgba(245,240,224,.07)}" +
  ".cif-tg>.cif-tr{font:600 9.5px 'Inter','Helvetica Neue',sans-serif;letter-spacing:.14em;color:" + T3 + ";text-align:left;padding:2.5px 8px 2.5px 0}.cif-tr i{font-style:normal;font-weight:500;letter-spacing:0;margin-left:.4em;opacity:.8}" +
  ".cif-tg>.cif-tv{border-top:0;font-weight:700;color:var(--c)}.cif-tv[data-ci-feita]{cursor:pointer}.cif-tv.feita{text-shadow:0 0 10px rgba(255,140,66,.6)}" +
  ".cif-tg>.m{color:" + VERDE + "}.cif-tg>.e{color:#A6EBC6}" +
  // caixa ESTREITA (a tela de 3 colunas na TV 16:9): títulos podem quebrar, a nota de cima sai, os 5 números da freada apertam
  "@container (max-width:600px){.cif-topo{flex-wrap:wrap;row-gap:2px}[data-ci='freada'] .cif-nota,[data-ci='vaza'] .cif-nota{display:none}" +
    ".cif-n{padding-left:8px}.cif-n small{font-size:10px;letter-spacing:.05em}.cif-n b{font-size:19px}.cif-n b.q{font-size:15px}.cif-n em{font-size:10px}" +
    // FEITA e os botões das voltas: o lado direito do tubo tem ~100 px na TV 16:9 e cabia UM botão por linha (medido 10/11:
    // 5 voltas = 5 linhas, o palco encolhia e os marcos encavalavam). Aqui o nome fica no lugar dele, em cima dos marcos da
    // direita, e os botões ganham a linha de baixo com a largura TODA da caixa, encostados à direita (5 botões = 1 linha)
    ".cif-quem{grid-template-rows:26px auto}.cif-quem>.cif-lado.e{grid-column:1;grid-row:1;justify-content:flex-start;padding-right:0}.cif-quem>.cif-escala{grid-column:2;grid-row:1}" +
    ".cif-lado.d{grid-column:1 / -1;grid-row:1 / span 2;padding-left:0;text-align:right;pointer-events:none}" +
    ".cif-lado.d>.cif-id{display:flex;width:calc((100% - var(--tw))/2 - var(--vao) - 8px);margin:0 0 1.5px auto}.cif-lado.d>.cif-v{margin:0 0 5px 8px;pointer-events:auto}}" +
  // «onde o tempo vaza» estreita: o total e as 3 pernas numa faixa só, em cima
  "@container (max-width:430px){.cif-res{grid-template-columns:minmax(0,1fr);gap:7px}" +
    ".cif-res>div:first-child{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:18px;align-items:center}" +
    ".cif-res>div:first-child>.cif-rot{grid-column:1 / -1}.cif-res>div:first-child>.cif-rot br{display:none}" +
    ".cif-res .cif-total{grid-column:1;grid-row:2}.cif-res .cif-sub{grid-column:1;grid-row:3}.cif-res .cif-split{display:none}.cif-res .cif-leg{grid-column:2;grid-row:2 / span 2}" +
    // a leitura de cada foco segue em até 2 linhas (cortada com «…» ela escondia o fim da frase); a altura sai da rolagem,
    // que na caixa estreita perde os pedaços de legenda .cif-x4 e aceita linhas mais baixas sem encavalar a meta na nota
    ".cif-x4{display:none}.cif-rol-g{--rl:17px}.cif-rol-t>u{top:-3px;bottom:-3px}}" +
  // FORMA | TEMPO (11/11): os dois botões e a vista do tempo; a vista que não está escolhida some (as duas estão no HTML)
  ".cif-vis{display:inline-flex;gap:4px;margin-left:14px;vertical-align:1px}.cif-vis button{font:600 11px " + MONO + ";letter-spacing:.12em;text-transform:uppercase;padding:2px 10px;border-radius:999px;cursor:pointer;border:1px solid rgba(245,240,224,.15);background:transparent;color:" + T2 + "}" +
  ".cif-vis button.sel{border-color:rgba(212,175,55,.6);background:rgba(212,175,55,.14);color:" + OURO + "}" +
  "[data-ci-vendo='tempo'] [data-ci='ci-barra'],[data-ci-vendo='tempo'] [data-ci='nota-forma'],[data-ci-vendo='forma'] [data-ci='ci-tempo'],[data-ci-vendo='forma'] [data-ci='nota-tempo']{display:none}" +
  ".cif-tp{flex:1 1 0;min-height:0;position:relative;margin:2px 0 4px}" +
  ".cif-tp-q{position:absolute;left:44px;right:12px;top:58px;bottom:58px}" +
  ".cif-tp-mk{position:absolute;transform:translateX(-50%);white-space:nowrap;text-align:center;line-height:1.15}" +
  ".cif-tp-mk small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.16em;color:var(--c)}" +
  ".cif-tp-mk b{display:block;font:700 15px " + MONO + ";color:" + T1 + "}.cif-tp-mk b i{font-style:normal;font-size:.7em;color:" + T2 + ";margin-left:2px}" +
  ".cif-tp-mk.m{bottom:calc(100% + 6px)}.cif-tp-mk.f{top:calc(100% + 18px)}" +
  ".cif-tp-ex{position:absolute;top:calc(100% + 3px);transform:translateX(-50%);font:500 10.5px " + MONO + ";color:" + T3 + "}" +
  ".cif-tp-ey{position:absolute;right:calc(100% + 6px);transform:translateY(-50%);font:500 10.5px " + MONO + ";color:" + T3 + "}" +
  ".cif-tp-gd{position:absolute;left:4px;transform:translateY(-100%);font-size:10px;letter-spacing:.12em;color:" + T3 + "}" +
  '</style>';

/**
 * a FORMA da barra: simétrica em volta do eixo cx, sobe pela borda esquerda e desce pela direita. Só tem corpo onde a
 * força passa de FINO; cada trecho com corpo começa e acaba em ponta (no ponto vizinho, de largura ~0), e um buraco na
 * série fecha o trecho. A borda é uma curva suave que PASSA por todos os pontos (um a cada 2 m; Catmull-Rom → Bézier),
 * com os pontos de controle presos entre os dois vizinhos: entre dois pontos a barra nunca fica mais larga nem mais fina
 * que eles.
 * `s` e `k` (só para as camadas de luz do sólido): a camada tem `s` vezes a largura da forma e fica deslocada `k` larguras
 * para o lado da luz (esquerda) — em cada metro na proporção do raio dali; s = 1 e k = 0 é a forma medida.
 */
function fita(pts, campo, cx, meia, Y, s = 1, k = 0) {
  let d = '', seg = null;
  const borda = (P) => {
    let o = '';
    for (let k = 1; k < P.length; k++) {
      const a = P[k - 1], b = P[k], a0 = P[k - 2] || a, b1 = P[k + 1] || b;
      const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]), pr = (v) => Math.max(lo, Math.min(hi, v));
      o += 'C' + sx(pr(a[0] + (b[0] - a0[0]) / 6)) + ' ' + sx(a[1] + (b[1] - a0[1]) / 6) + ' ' + sx(pr(b[0] - (b1[0] - a[0]) / 6)) + ' ' + sx(b[1] - (b1[1] - a[1]) / 6) +
        ' ' + sx(b[0]) + ' ' + sx(b[1]);
    }
    return o;
  };
  const fecha = () => {
    if (seg && seg.length > 1) {
      const E = seg.map((p) => [cx - (s + k) * meia(p[campo]), Y(p.m)]), D = seg.slice().reverse().map((p) => [cx + (s - k) * meia(p[campo]), Y(p.m)]);
      d += 'M' + sx(E[0][0]) + ' ' + sx(E[0][1]) + borda(E) + 'L' + sx(D[0][0]) + ' ' + sx(D[0][1]) + borda(D) + 'Z';
    }
    seg = null;
  };
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], v = p[campo];
    if (v != null && v > FINO) {
      if (!seg) { seg = []; const antes = pts[k - 1]; if (antes && antes[campo] != null) seg.push(antes); }
      seg.push(p);
    } else if (seg) { if (v != null) seg.push(p); fecha(); }
  }
  fecha();
  return d;
}

/** metros com sinal (antes da linha de entrada = negativo) */
const mt = (m) => (m < 0 ? '−' : '') + n(m, 0);

/**
 * O PALCO: UM sólido em pé no centro, dentro de um tubo de vidro — o carro sobe a tela (linha de entrada embaixo) e a
 * ESPESSURA do sólido em cada metro é a força de freada (G do RaceBox, na forma alisada `fs` do pacote): engrossa quando
 * ele aperta, emagrece quando solta. É um sólido de REVOLUÇÃO visto de frente: a largura desenhada continua exatamente
 * a força (nenhuma perspectiva deforma a leitura); o volume vem da luz (camadas mais estreitas para o lado da luz),
 * dos arcos a cada 10 m e dos anéis dos marcos. O sólido cheio é a FEITA (laranja); a MELHOR é uma casca de vidro verde
 * em volta, no mesmo eixo e na mesma escala — onde o verde sobra para fora, a melhor freou mais forte naquele metro.
 * Sem feita para comparar, o sólido cheio é a própria MELHOR (verde). TIROU O PÉ · PISOU · PICO · SOLTOU: um anel em volta do sólido
 * e um fio até o número grande — os da melhor à esquerda, os da feita à direita. Os números são os MEDIDOS (a forma
 * alisada é só a espessura desenhada).
 */
function palcoFreada(t, R) {
  const fr = R.fr, y0 = fr.deM;
  const y1 = Math.max(y0 + 10, Math.min(fr.ateM, Math.ceil((Math.max(...fr.passagens.map((p) => p.marcos.soltou.m)) + FOLGA_DEPOIS_M) / 10) * 10));
  const Y = (m) => 1 - (m - y0) / (y1 - y0);                       // entrada embaixo: mais metros = mais alto
  const topo = Math.max(1, Math.ceil(((fr.fMax == null ? 0.8 : fr.fMax) + 0.05) * 5) / 5);
  const meia = (f) => MEIA * Math.max(0, Math.min(topo, f == null ? 0 : f)) / topo;
  const naJanela = (p) => p.pts.filter((q) => q.m >= y0 - 1e-9 && q.m <= y1 + 1e-9);
  const lados = [{ quem: 'melhor', p: R.melhor, cor: VERDE, lado: -1 }].concat(R.feita ? [{ quem: 'feita', p: R.feita, cor: LARANJA, lado: 1 }] : []);
  const cheia = R.feita ? lados[1] : lados[0], tinta = TINTA[cheia.quem], ptsC = naJanela(cheia.p);
  // o tubo: marcas de 10 m nas duas bordas, um aro a cada 50 m e o aro da linha de entrada; os arcos do sólido a cada 10 m
  const temEntrada = y0 <= 0 && y1 >= 0;
  let chao = '', aros = '', arcos = '';
  for (let m = Math.ceil(y0 / 10) * 10; m <= y1 + 1e-9; m += 10) {
    const y = sx(Y(m));
    if (m % 50 === 0) aros += '<i class="cif-aro' + (m === 0 ? ' ent' : '') + '" style="top:' + pc(Y(m)) + '" data-ci-aro="' + m + '"' + (m === 0 ? ' data-ci="barra-entrada"' : '') + '></i>';
    chao += '<path d="M0 ' + y + 'H' + (m % 50 === 0 ? 40 : 18) + 'M' + (1000 - (m % 50 === 0 ? 40 : 18)) + ' ' + y + 'H1000" stroke="rgba(245,240,224,' + (m % 50 === 0 ? '.26' : '.13') + ')" fill="none"' + NS + ' data-ci-marca="' + m + '"/>';
    const q = ptsC.find((x) => Math.abs(x.m - m) < 1.01), w = q ? meia(q.fs) : 0;
    if (w > 0.03) arcos += 'M' + sx(0.5 - w) + ' ' + y + 'A' + sx(w) + ' ' + sx(w * ACHATA) + ' 0 0 0 ' + sx(0.5 + w) + ' ' + y;
  }
  // o sólido: a forma medida (pele escura do lado da sombra) + camadas de luz recortadas por ela + arcos + fio de contorno
  const dC = fita(ptsC, 'fs', 0.5, meia, Y), luz = (s, k) => fita(ptsC, 'fs', 0.5, meia, Y, s, k);
  const defs = '<defs><clipPath id="cif-corpo"><path d="' + dC + '"/></clipPath>' +
    '<linearGradient id="cif-pele" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + tinta.base + '"/><stop offset=".45" stop-color="' + tinta.base + '"/><stop offset="1" stop-color="' + tinta.sombra + '"/></linearGradient>' +
    '<linearGradient id="cif-casca" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + VERDE + '" stop-opacity=".36"/><stop offset=".14" stop-color="' + VERDE + '" stop-opacity=".10"/>' +
      '<stop offset=".5" stop-color="' + VERDE + '" stop-opacity=".03"/><stop offset=".86" stop-color="' + VERDE + '" stop-opacity=".09"/><stop offset="1" stop-color="' + VERDE + '" stop-opacity=".30"/></linearGradient>' +
    // o desenho é esticado (1000 × 1000 → ~230 × 370 px): o desfoque leva dois desvios para sair redondo na tela
    '<filter id="cif-suave" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="16 10"/></filter>' +
    '<filter id="cif-fino" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="5 3"/></filter></defs>';
  let formas = '<path d="' + dC + '" fill="url(#cif-pele)" data-ci-linha="' + cheia.quem + '" data-ci-volta="' + cheia.p.volta + '"/>' +
    '<g clip-path="url(#cif-corpo)" data-ci="luz"><g filter="url(#cif-suave)">' +
      '<path d="' + luz(0.84, 0.10) + '" fill="' + tinta.meio + '" fill-opacity=".9"/>' +
      '<path d="' + luz(0.54, 0.21) + '" fill="' + tinta.claro + '" fill-opacity=".8"/>' +
      '<path d="' + luz(0.18, 0.35) + '" fill="' + tinta.luz + '" fill-opacity=".92"/>' +
      '<path d="' + luz(0.05, -0.88) + '" fill="' + tinta.claro + '" fill-opacity=".45"/></g>' +
      '<path d="' + arcos + '" fill="none" stroke="#000" stroke-opacity=".24"' + NS + ' data-ci="arcos"/></g>' +
    '<path d="' + dC + '" fill="none" stroke="' + tinta.claro + '" stroke-opacity=".5" stroke-linejoin="round"' + NS + '/>';
  const brilho = '<path d="' + dC + '" fill="' + cheia.cor + '"/>';
  if (R.feita) {   // a MELHOR: casca de vidro verde em volta do sólido
    const ptsM = naJanela(R.melhor), dM = fita(ptsM, 'fs', 0.5, meia, Y);
    formas += '<path d="' + dM + '" fill="url(#cif-casca)" data-ci-vulto="melhor"/>' +
      '<path d="' + fita(ptsM, 'fs', 0.5, meia, Y, 0.035, 0.8) + '" fill="#E8FFF3" fill-opacity=".55" filter="url(#cif-fino)"/>' +
      '<path d="' + dM + '" fill="none" stroke="' + FUNDO + '" stroke-opacity=".5" stroke-width="4" stroke-linejoin="round"' + NS + '/>' +
      '<path d="' + dM + '" fill="none" stroke="' + VERDE + '" stroke-width="1.8" stroke-linejoin="round"' + NS + ' data-ci-linha="melhor" data-ci-volta="' + R.melhor.volta + '"/>';
  }
  // marcos: anel em volta do sólido, ponto na ponta do anel, fio até fora do tubo e o número grande ao lado (afastados para não encavalar)
  let fios = '', pontos = '', aneisT = '', aneisF = '';
  const col = { melhor: '', feita: '' };
  for (const L of lados) {
    const mk = L.p.marcos, lista = [];
    // TIROU O PÉ (Flávio 11/11 ~13h30: «marque o ponto em que ele tirou o pé do acelerador somente pelo GPS por enquanto,
    // depois nós vamos pegar isso da FT470»): o metro e o km/h vêm prontos do `tempo` da Frenagem (inferido do G do RaceBox:
    // o fim da aceleração antes do toque); ali ele não freia, então o anel abraça o eixo
    const tp = L.p.tempo && L.p.tempo.marcos ? L.p.tempo.marcos.tirouPe : null;
    if (tp && tp.m != null) lista.push({ qual: 'tirou', m: tp.m, rot: 'TIROU O PÉ', num: mt(tp.m), un: 'm', sub: tp.kmh == null ? '' : 'a ' + n(tp.kmh, 0) + ' km/h', fL: 0 });
    lista.push({ qual: 'pisou', m: mk.pisou.m, rot: 'PISOU', num: mt(mk.pisou.m), un: 'm', sub: mk.pisou.kmh == null ? '' : 'a ' + n(mk.pisou.kmh, 0) + ' km/h', fL: mk.pisou.fsLinha });
    if (mk.pico && mk.pico.f != null) lista.push({ qual: 'pico', m: mk.pico.m, rot: 'PICO', num: n(mk.pico.f, 2), un: 'G', sub: 'aos ' + mt(mk.pico.m) + ' m', fL: mk.pico.fsLinha });
    lista.push({ qual: 'soltou', m: mk.soltou.m, rot: 'SOLTOU', num: mt(mk.soltou.m), un: 'm', sub: mk.soltou.kmh == null ? '' : 'a ' + n(mk.soltou.kmh, 0) + ' km/h', fL: mk.soltou.fsLinha });
    const it = lista.map((x) => ({ ...x, y: Math.max(0, Math.min(1, Y(x.m))) })).sort((a, b) => a.y - b.y);
    it.forEach((x, k) => { x.yr = Math.max(x.y, k ? it[k - 1].yr + AFASTA : MARCO_DE); });
    for (let k = it.length - 1; k >= 0; k--) { const teto = k === it.length - 1 ? MARCO_ATE : it[k + 1].yr - AFASTA; if (it[k].yr > teto) it[k].yr = teto; }
    for (const x of it) {
      const r = Math.min(0.5, meia(x.fL) + ANEL_FOLGA), bx = 0.5 + L.lado * r;   // o anel passa por fora da forma na altura do marco
      const anel = (meio) => '<i class="cif-anel ' + meio + '" style="--c:' + L.cor + ';top:' + pc(x.y) + ';width:' + pc(2 * r) + '"' + (meio === 'f' ? ' data-ci-anel="' + L.quem + '-' + x.qual + '"' : '') + '></i>';
      aneisT += anel('t'); aneisF += anel('f');
      fios += '<line x1="' + sx(L.lado < 0 ? 0 : 1) + '" x2="' + sx(bx) + '" y1="' + sx(x.y) + '" y2="' + sx(x.y) + '" stroke="' + L.cor + '" stroke-opacity=".5"' + NS + ' data-ci-risco="' + L.quem + '-' + x.qual + '"/>';
      pontos += '<i class="cif-pt" style="--c:' + L.cor + ';left:' + pc(bx) + ';top:' + pc(x.y) + '" data-ci-ponto="' + L.quem + '-' + x.qual + '"></i>';
      col[L.quem] += '<i class="cif-fio h" style="--c:' + L.cor + ';top:' + pc(x.y) + '"></i>' +
        (Math.abs(x.yr - x.y) > 0.004 ? '<i class="cif-fio v" style="--c:' + L.cor + ';top:' + pc(Math.min(x.y, x.yr)) + ';height:' + pc(Math.abs(x.yr - x.y)) + '"></i>' : '') +
        '<div class="cif-m' + (x.qual === 'pico' ? ' pico' : '') + '" style="--c:' + L.cor + ';top:' + pc(x.yr) + '" data-ci-marco="' + L.quem + '-' + x.qual + '"><small>' + x.rot + '</small><b>' + x.num + '<i>' + x.un + '</i></b>' +
        (x.sub ? '<em>' + x.sub + '</em>' : '') + '</div>';
    }
  }
  // VÃO PÉ → FREIO (Flávio 11/11 ~18h3x: «pinta de um jeito bacana para a gente perceber [...] quando ele tira o pé do
  // acelerador e [...] o ponto em que ele pisa no freio [...] hachurada [...] e coloca a diferença de metros»): faixa listrada
  // na metade do tubo de cada passagem (melhor à esquerda, feita à direita; sem feita, o tubo inteiro), do TIROU O PÉ ao
  // PISOU, com os metros (peFreioM, conta do cérebro) no meio. Atrás do sólido; a etiqueta por cima de tudo.
  let vaoDefs = '', vaoSvg = '', vaoHtml = '';
  for (const L of lados) {
    const tp = L.p.tempo && L.p.tempo.marcos ? L.p.tempo.marcos.tirouPe : null, dm = L.p.tempo ? L.p.tempo.peFreioM : null;
    if (!tp || tp.m == null || !(dm > 0)) continue;
    const ya = Math.max(0, Math.min(1, Y(tp.m))), yb = Math.max(0, Math.min(1, Y(tp.m + dm)));
    const xa = R.feita && L.lado > 0 ? 0.5 : 0, xb = R.feita && L.lado < 0 ? 0.5 : 1, id = 'cif-vao-' + L.quem;
    // riscos a ~45° na tela (o desenho é esticado ~230 × 370 px: 1 de altura = 1,6 de largura), recortados na faixa
    let riscos = '';
    for (let x = xa - 1.6; x < xb; x += 0.065) riscos += 'M' + sx(x) + ' ' + sx(1) + 'L' + sx(x + 1.6) + ' 0';
    vaoDefs += '<clipPath id="' + id + '"><rect x="' + sx(xa) + '" y="' + sx(yb) + '" width="' + sx(xb - xa) + '" height="' + sx(ya - yb) + '"/></clipPath>';
    vaoSvg += '<g data-ci-vao="' + L.quem + '" data-ci-vao-m="' + dm + '"><rect x="' + sx(xa) + '" y="' + sx(yb) + '" width="' + sx(xb - xa) + '" height="' + sx(ya - yb) + '" fill="' + L.cor + '" fill-opacity=".12"/>' +
      '<path d="' + riscos + '" clip-path="url(#' + id + ')" stroke="' + L.cor + '" stroke-opacity=".62" stroke-width="2" fill="none"' + NS + '/>' +
      '<path d="M' + sx(xa) + ' ' + sx(ya) + 'H' + sx(xb) + 'M' + sx(xa) + ' ' + sx(yb) + 'H' + sx(xb) + '" stroke="' + L.cor + '" stroke-width="2" fill="none"' + NS + '/></g>';
    // a placa fica FORA do tubo transparente (Flávio 11/11 ~19h: «afasta as placas de pé-freio para fora do tubo»), encostada
    // na parede do lado da passagem (feita à direita, melhor à esquerda), na altura do meio da faixa
    const dir = R.feita && L.lado > 0;
    vaoHtml += '<span class="cif-vao' + (dir ? ' d' : '') + '" style="--c:' + L.cor + ';top:' + pc((ya + yb) / 2) + ';left:' + (dir ? '100%' : '0') + '" data-ci="vao-' + L.quem + '"><b>' + n(dm, 0) + '<i>m</i></b><small>PÉ → FREIO</small></span>';
  }
  const svg = (cls, miolo, attr) => '<svg class="cif-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 1000 1000" preserveAspectRatio="none"' + (attr || '') + '>' + miolo + '</svg>';
  return '<div class="cif-grade cif-palco" data-ci="ci-barra" data-ci-janela="' + y0 + ' ' + y1 + '" data-ci-topo="' + topo + '" data-ci-meia="' + MEIA + '">' +
    '<div class="cif-col e"><div class="cif-area">' + col.melhor + '</div></div>' +
    // de trás para a frente: fundo do tubo · piso · aros · brilho · metade de trás dos anéis · o sólido · metade da frente · pontos · boca · reflexo do vidro
    '<div class="cif-trilho"><div class="cif-area" style="--c:' + cheia.cor + '"><div class="cif-tubo"></div><i class="cif-piso"></i>' + aros + svg('cif-brilho', brilho, ' aria-hidden="true"') + aneisT +
      svg('', defs.replace('</defs>', vaoDefs + '</defs>') + chao + vaoSvg + formas + fios, ' data-pix="ci-barra"') + aneisF + pontos + vaoHtml + '<i class="cif-boca"></i><i class="cif-vidro"></i>' +
      // o nome fica sempre embaixo do tubo, fora da elipse do piso; quem marca o metro exato da entrada é o aro claro
      (temEntrada ? '<span class="cif-ent" style="top:100%" data-ci="barra-entrada-nome">ENTRADA</span>' : '') + '</div></div>' +
    '<div class="cif-col d"><div class="cif-area">' + (R.feita ? col.feita : '<div class="cif-so" data-ci="sem-feita">Sem outra passagem com freada medida para comparar.</div>') + '</div></div>' +
    '</div>';
}

// a LINHA DO TEMPO (11/11): só escala de desenho e texto do `tempo` que vem pronto no pacote
const MARCOS_TEMPO = [['tirouPe', 'TIROU O PÉ'], ['toque', 'TOQUE'], ['pisou', 'PISOU'], ['pico', 'PICO'], ['soltou', 'SOLTOU']];
const AFASTA_TEMPO = 0.105;   // folga mínima entre dois nomes de marco na mesma fileira (fração da largura do quadro)

/** os segundos com vírgula e sinal só quando negativo */
const seg = (v) => (v < 0 ? '−' : '') + n(v, 2);

/**
 * a vista TEMPO: força × segundos, melhor (verde) e feita (laranja) alinhadas no «tirou o pé» (0 s). Cada décimo é um
 * ponto no meio do décimo; décimo sem leitura corta a linha. Marcos: risco vertical + nome e segundos — os da melhor em
 * cima do quadro, os da feita embaixo. Guias tracejadas no TOQUE (0,12 G) e no PISOU (0,25 G).
 */
function palcoTempo(R) {
  const lados = [{ quem: 'melhor', p: R.melhor, cor: VERDE }].concat(R.feita ? [{ quem: 'feita', p: R.feita, cor: LARANJA }] : []).filter((L) => L.p && L.p.tempo);
  if (!lados.length) return '<div class="cif-tp" data-ci="ci-tempo" data-ci-tempo="vazio"><div class="cif-so" style="position:static;padding:20px 0">Sem a linha do tempo desta freada.</div></div>';
  const g = R.fr.guias || {};
  const x0 = Math.min(...lados.map((L) => L.p.tempo.deS)), x1 = Math.max(...lados.map((L) => L.p.tempo.ateS));
  const fs = lados.flatMap((L) => L.p.tempo.linha.map((q) => q.f)).filter((f) => f != null);
  const topo = Math.max(0.6, Math.ceil((Math.max(...fs, 0) + 0.05) * 5) / 5), base = Math.min(0, Math.floor(Math.min(...fs, 0) * 10) / 10);
  const X = (t) => (t - x0) / (x1 - x0), Y = (f) => 1 - (f - base) / (topo - base);
  let svg = '', html = '';
  // eixo: um risco a cada 0,5 s; o zero (o «tirou o pé») mais forte
  for (let t = Math.ceil(x0 * 2) / 2; t <= x1 + 1e-9; t += 0.5) {
    const z = Math.abs(t) < 1e-9;
    svg += '<path d="M' + sx(X(t)) + ' 0V1000" stroke="rgba(245,240,224,' + (z ? '.28' : '.08') + ')" fill="none"' + NS + ' data-ci-tx="' + t + '"/>';
    html += '<span class="cif-tp-ex" style="left:' + pc(X(t)) + '">' + (z ? '0' : seg(t)) + ' s</span>';
  }
  for (let f = 0; f <= topo + 1e-9; f += 0.2) html += '<span class="cif-tp-ey" style="top:' + pc(Y(f)) + '">' + n(f, 1) + '</span>';
  svg += '<path d="M0 ' + sx(Y(0)) + 'H1000" stroke="rgba(245,240,224,.3)" fill="none"' + NS + '/>';
  for (const [f, rot, q] of [[g.toqueF, 'toque', 'toque'], [g.freioF, 'pisou', 'pisou']]) {
    if (f == null) continue;
    svg += '<path d="M0 ' + sx(Y(f)) + 'H1000" stroke="rgba(245,240,224,.22)" stroke-dasharray="5 5" fill="none"' + NS + ' data-ci-guia="' + q + '"/>';
    html += '<span class="cif-tp-gd" style="top:' + pc(Y(f)) + '">' + rot + ' ' + n(f, 2) + ' G</span>';
  }
  for (const L of lados) {
    // a linha por décimo: um ponto no meio de cada décimo; décimo sem leitura abre um buraco
    const d = L.p.tempo.decimoS || 0.1;
    let caminho = '', area = '', seg0 = [];
    const fecha = () => {
      if (seg0.length > 1) {
        caminho += 'M' + seg0.map(([a, b]) => sx(a) + ' ' + sx(b)).join('L');
        area += 'M' + sx(seg0[0][0]) + ' ' + sx(Y(0)) + 'L' + seg0.map(([a, b]) => sx(a) + ' ' + sx(b)).join('L') + 'L' + sx(seg0[seg0.length - 1][0]) + ' ' + sx(Y(0)) + 'Z';
      }
      seg0 = [];
    };
    for (const q of L.p.tempo.linha) { if (q.f == null) fecha(); else seg0.push([X(q.s + d / 2), Y(q.f)]); }
    fecha();
    svg += '<path d="' + area + '" fill="' + L.cor + '" fill-opacity="' + (L.quem === 'feita' ? '.16' : '.10') + '"/>' +
      '<path d="' + caminho + '" fill="none" stroke="' + L.cor + '" stroke-width="' + (L.quem === 'feita' ? 2.4 : 2) + '" stroke-linejoin="round"' + NS + ' data-ci-tlinha="' + L.quem + '" data-ci-volta="' + L.p.volta + '"/>';
    // marcos: risco vertical na cor + nome e segundos (melhor em cima, feita embaixo), afastados para não encavalar
    const mk = L.p.tempo.marcos, it = MARCOS_TEMPO.filter(([q]) => mk[q]).map(([q, rot]) => ({ q, rot, x: X(mk[q].s), s: mk[q].s }));
    it.forEach((x, k) => { x.xr = Math.max(x.x, k ? it[k - 1].xr + AFASTA_TEMPO : 0.03); });
    for (let k = it.length - 1; k >= 0; k--) { const teto = k === it.length - 1 ? 0.97 : it[k + 1].xr - AFASTA_TEMPO; if (it[k].xr > teto) it[k].xr = teto; }
    for (const x of it) {
      svg += '<path d="M' + sx(x.x) + ' 0V1000" stroke="' + L.cor + '" stroke-opacity="' + (x.q === 'tirouPe' ? '.45' : '.6') + '"' + (x.q === 'tirouPe' ? ' stroke-dasharray="3 4"' : '') + ' fill="none"' + NS + ' data-ci-tmarco="' + L.quem + '-' + x.q + '" data-ci-ts="' + x.s + '"/>';
      html += '<span class="cif-tp-mk ' + (L.quem === 'melhor' ? 'm' : 'f') + '" style="--c:' + L.cor + ';left:' + pc(x.xr) + '" data-ci-tnome="' + L.quem + '-' + x.q + '"><small>' + x.rot + '</small><b>' + seg(x.s) + '<i>s</i></b></span>';
    }
  }
  return '<div class="cif-tp" data-ci="ci-tempo" data-ci-tx0="' + x0 + '" data-ci-tx1="' + x1 + '" data-ci-ttopo="' + topo + '" data-ci-tbase="' + base + '"><div class="cif-tp-q">' +
    '<svg class="cif-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">' + svg + '</svg>' + html + '</div></div>';
}

/** os números-chave da freada: a diferença da feita para a melhor em destaque e, embaixo, melhor → feita */
function numerosFreada(t, R) {
  const fr = R.fr, I = R.melhor, F = R.feita, ig = fr.igual, d = F ? F.vsRef : null;
  const vazio = '<b class="q">—</b>';
  const val = (v, casas, un) => (v == null ? vazio : '<b>' + n(v, casas) + '<i>' + un + '</i></b>');
  const sinal = (v, casas, un, ruido) => (v == null ? vazio : Math.abs(v) <= ruido ? '<b class="q">igual</b>' : '<b>' + sg(v, casas) + '<i>' + un + '</i></b>');
  const metros = (v, fora) => (v == null ? vazio : fora === false || Math.abs(v) <= ig.m ? '<b class="q">no ponto</b>' : '<b>' + n(v, 0) + '<i>m ' + (v < 0 ? 'antes' : 'depois') + '</i></b>');
  const par = (a, b, casas, un) => (a == null || b == null ? '' : '<em><u style="color:' + VERDE + '">' + a + '</u> → <u style="color:' + LARANJA + '">' + b + '</u>' + (un ? ' ' + un : '') + '</em>');
  const min = (p) => (p.marcos.minima ? p.marcos.minima.kmh : null), tx = (v, casas) => (v == null ? null : n(v, casas));
  const col = [
    ['pisou', 'PISOU', (p) => p.marcos.pisou.m, 0, 'm', () => metros(d.pisouM, d.foraDoPonto)],
    ['ataque', 'ATAQUE', (p) => p.medidas.ataqueS, 2, 's', () => sinal(d.ataqueS, 2, 's', ig.s)],
    ['pico', 'PICO', (p) => p.medidas.picoF, 2, 'G', () => sinal(d.picoF, 2, 'G', 0.004)],
    ['freio', 'NO FREIO', (p) => p.medidas.freioS, 2, 's', () => sinal(d.freioS, 2, 's', ig.s)],
    ['minima', 'VEL. MÍNIMA', min, 1, 'km/h', () => sinal(d.minimaKmh, 1, 'km/h', ig.kmh)],
  ];
  let h = '<div class="cif-dif" data-ci="numeros-freada"><div class="cif-dif-t" data-ci="numeros-titulo">' +
    (F ? 'A feita <b style="color:' + LARANJA + '">V' + F.volta + '</b> contra a melhor <b style="color:' + VERDE + '">V' + I.volta + '</b>' : 'A melhor <b style="color:' + VERDE + '">V' + I.volta + '</b>') + '</div><div class="cif-dif-g">';
  for (const c of col) {
    const a = c[2](I), b = F ? c[2](F) : null;
    h += '<div class="cif-n" data-ci-num="' + c[0] + '"><small>' + c[1] + '</small>' + (F ? c[5]() + par(tx(a, c[3]), tx(b, c[3]), c[3], c[0] === 'minima' ? '' : c[4]) : val(a, c[3], c[4])) + '</div>';
  }
  return h + '</div></div>';
}

const ONDE_NO_IDEAL = { faltou: 'faltou G', ponto: 'no ponto', passou: 'passou do ponto' };
/**
 * O IDEAL TEÓRICO da curva, numa linha dourada: um PONTO calculado pelo Ponto ideal (G lateral no miolo + saída do topo
 * da curva G × saída) — não é passagem real nem curva de força, por isso não vira barra. Sem voltas bastantes, diz
 * quantas já tem; aqui é só texto do pacote (`t.ideal`).
 */
function linhaIdeal(t) {
  const I = t.ideal; if (!I) return '';
  const it = (txt) => '<span>' + txt + '</span>', forte = (txt) => '<b>' + txt + '</b>';
  let corpo, estado;
  if (I.vale && I.gTopo != null && I.kmhTopo != null) {
    estado = 'vale';
    const u = I.ultima;
    corpo = it('G no miolo ' + forte(n(I.gTopo, 2))) + it('saída ' + forte(n(I.kmhTopo, 1)) + ' km/h') + (I.faixa ? it('faixa ' + n(I.faixa[0], 2) + '–' + n(I.faixa[1], 2) + ' G') : '') +
      (u && u.g != null && ONDE_NO_IDEAL[u.onde] ? it('V' + u.volta + ' fez ' + n(u.g, 2) + ' G: ' + ONDE_NO_IDEAL[u.onde] + (u.ganhoKmh > 0 ? ' (+' + n(u.ganhoKmh, 1) + ' km/h, estimativa)' : '')) : '');
  } else if (I.motivo === 'sem topo') {
    estado = 'sem-topo';
    corpo = it('as ' + I.n + ' voltas válidas ainda não formam um topo na curva G × saída');
  } else {
    estado = 'aprendendo';
    corpo = it('aprendendo: ' + (I.n == null ? 0 : I.n) + ' de ' + (I.minimo == null ? 5 : I.minimo) + ' voltas válidas com G nesta curva');
  }
  return '<div data-ci="ideal-teorico" data-ci-ideal="' + estado + '" class="cif-ideal"><b>IDEAL TEÓRICO DA CURVA</b>' + corpo + '</div>';
}

/** a caixa grande da esquerda: título, quem é quem (e os botões da feita), o palco do sólido, os números-chave, o ideal teórico e a nota */
function caixaFreada(t, feitaPedida) {
  const tit = '<span class="cif-tit">Formato da freada<b>' + esc(t.nome) + '</b></span>';
  if (!t.freada) return '<div class="cif" data-ci="freada" data-ci-feita-volta="">' + '<div class="cif-topo">' + tit + '</div><div class="cif-pe" style="padding:14px 0;font-size:13px">Sem a série de força desta curva para desenhar.</div></div>';
  const R = papeis(t, feitaPedida), g = R.fr.guias;
  const botoes = '<span class="cif-vis" data-ci="vista">' + [['forma', 'Forma'], ['tempo', 'Tempo']].map(([q, rot]) =>
    '<button type="button" data-ci-vista="' + q + '" aria-pressed="' + (vistaFreada === q ? 'true' : 'false') + '"' + (vistaFreada === q ? ' class="sel"' : '') + '>' + rot + '</button>').join('') + '</span>';
  const topo = '<div class="cif-topo"><span>' + tit + botoes + '</span>' +
    '<span class="cif-nota" data-ci="nota-forma">espessura = força de freada (G)' + (g.filtroLeituras ? ' · forma: mediana de ' + g.filtroLeituras + ' leituras (0,2 s)' : '') + '</span>' +
    '<span class="cif-nota" data-ci="nota-tempo">força de freada (G) a cada 0,1 s · as duas alinhadas no «tirou o pé»</span></div>';
  const quem = '<div class="cif-grade cif-quem" data-ci="quem">' +
    '<div class="cif-lado e"><span class="cif-id" style="--c:' + VERDE + '"><i></i>MELHOR<b>V' + R.melhor.volta + '</b></span></div>' +
    '<div class="cif-escala" data-ci="barra-escala"><i></i><span>' + n(Math.max(1, Math.ceil(((R.fr.fMax == null ? 0.8 : R.fr.fMax) + 0.05) * 5) / 5), 1) + ' G</span><i></i></div>' +
    '<div class="cif-lado d">' + (R.feita ? '<span class="cif-id" style="--c:' + LARANJA + '"><i></i>FEITA</span>' + R.comps.map(p =>
      '<button type="button" class="cif-v' + (p === R.feita ? ' sel' : '') + '" data-ci-feita="' + p.volta + '" data-volta="' + p.volta + '">V' + p.volta + '</button>').join('') : '') + '</div></div>';
  const pe = '<div class="cif-pe" data-ci="quem-regua">MELHOR = a passagem dele de menor custo nesta curva · PISOU = força acima de ' + n(g.freioF, 2) + ' G · SOLTOU = abaixo de ' + n(g.soltouF, 2) +
    ' G · ATAQUE = tempo até 80% do pico · o carro não grava pressão de pedal' +
    (g.toqueF != null ? ' · TOQUE = força acima de ' + n(g.toqueF, 2) + ' G · TIROU O PÉ = inferido: o carro deixou de acelerar (força acima de ' + n(g.tirouF, 2) + ' G) antes do toque' : '') + '</div>';
  return '<div class="cif" data-ci="freada" data-ci-melhor="' + R.melhor.volta + '" data-ci-feita-volta="' + (R.feita ? R.feita.volta : '') + '" data-ci-vendo="' + vistaFreada + '">' + topo + quem +
    palcoFreada(t, R) + palcoTempo(R) + numerosFreada(t, R) + linhaIdeal(t) + pe + '</div>';
}

/**
 * «Onde o tempo vaza»: quanto as últimas passagens perdem para a melhor na volta, as 3 maiores perdas já com a leitura
 * e a CURVA ESCOLHIDA — as 3 pernas dela, o pedaço que mais custa (em laranja), a leitura e a ressalva observação ×
 * regra. O bloco da escolhida tem tamanho fixo: trocar de curva não mexe no arranjo.
 */
function resumo(C, iSel) {
  const S = C.soma, ig = C.igualS, sel = C.trechos[iSel];
  const pos = PERNAS.map(q => Math.max(0, S[q])), tot = pos.reduce((a, b) => a + b, 0) || 1;
  const cores = { freada: 'rgba(255,140,66,.45)', meio: 'rgba(255,140,66,.70)', saida: LARANJA };
  let h = '<div class="cif-res" data-ci="resumo"><div><div class="cif-rot">Perdido para a melhor <br>nas ' + S.n + ' curvas</div>' +
    '<div class="cif-total" style="color:' + corDaPerda(S.total, ig) + '" data-ci="soma">' + sg(S.total, 2) + '<i>s</i></div>' +
    '<div class="cif-sub">típico de ' + C.nComparadas + ' passag' + (C.nComparadas === 1 ? 'em' : 'ens') + '</div>' +
    '<div class="cif-split">' + PERNAS.map((q, k) => '<i style="width:' + (pos[k] / tot * 100).toFixed(1) + '%;background:' + cores[q] + '"></i>').join('') + '</div>' +
    '<div class="cif-leg">' + PERNAS.map((q) => '<span data-ci-perna-soma="' + q + '"><i style="background:' + cores[q] + '"></i>' + NOME_PERNA[q] + '<b>' + sg(S[q], 2) + '</b></span>').join('') + '</div></div>';
  h += '<div style="min-width:0"><div class="cif-rot" style="margin-bottom:4px">Onde focar no próximo stint</div>';
  if (!C.top.length) h += '<div style="font-size:13px;padding:4px 0;color:' + VERDE + '" data-ci="foco-vazio">Nenhuma curva perde mais que o ruído do GPS.</div>';
  C.top.forEach((x, k) => {
    h += '<div class="cif-foco' + (sel && x.i === sel.i ? ' sel' : '') + '" data-curva="' + C.trechos.findIndex(t => t.i === x.i) + '" data-ci="foco"><span>' + (k + 1) + '</span><b>' + esc(curto(x.nome)) + '</b>' +
      '<em>' + ROTULO_CURTO[x.perna] + '</em><strong>' + sg(x.s, 2) + '<i>s</i></strong><p data-ci="foco-leitura">' + esc(x.acao) + '</p></div>';
  });
  if (sel) {
    const temT = sel.ok && sel.tipica, nC = temT ? sel.comparadas.length : 0;
    h += '<div class="cif-esc" data-curva="' + iSel + '" data-ci="escolhida"><div class="cif-esc-t"><span class="cif-rot">Curva escolhida</span><b>' + esc(curto(sel.nome)) + '</b></div>';
    if (temT) {
      h += '<div class="cif-esc-p">' + PERNAS.map((q) => '<span' + (sel.elo && sel.elo.perna === q ? ' class="elo"' : '') + ' data-ci-perna="' + q + '">' + NOME_PERNA[q] + ' <b>' + sg(sel.tipica[q], 2) + '</b></span>').join('') + '</div>' +
        '<p data-ci="elo" data-ci-elo="' + (sel.elo ? sel.elo.perna : '') + '">' + (sel.elo ? esc(sel.elo.acao) + '.' : 'No ritmo da melhor: nenhum pedaço perde mais de ' + n(ig, 2) + ' s (ruído do GPS).') + '</p>' +
        '<small data-ci="ressalva">' + (sel.regra ? 'Regra: ' + sel.validas + ' passagens válidas.' : 'Observação, não regra: ' + nC + ' passag' + (nC === 1 ? 'em' : 'ens') + ' (regra com ' + C.minimo + ').') + '</small>';
    } else h += '<p data-ci="elo" data-ci-elo="">' + esc(sel.motivo || 'sem passagem para comparar') + '.</p>';
    h += '</div>';
  }
  return h + '</div></div>';
}

/**
 * ROLAGEM · onde focar (Flávio 10/11: «gráfico de rolagem (nem acelerando e nem freando) no ranking onde focar para
 * buscar zerar»; ~16h55: «Resgata também o painel de rolagem e faz ele também ultra premium»). É o MESMO ranking do
 * painel do mapa do Ponto ideal (`RL` = o `rolagem` que a Frenagem conta e o pacote repassa): uma linha por curva, na
 * ordem do pacote (maior rolagem em cima); o líquido do tubo = a mediana das voltas válidas (cor = nível), o traço
 * branco = a última volta, a linha verde = a meta (a troca de pedal). Aqui só escala de desenho e texto.
 * 11/11 (rolagem PONDERADA pela força lateral, conta em cerebro-frenagem-trecho.js): o líquido é só a rolagem que CUSTA; a
 * faixa hachurada clara atrás dele vai até a rolagem TOTAL (medianaTotalS) — a diferença é o tempo rolando com o carro
 * apontando na força lateral (de propósito, sem custo). Escala = a maior rolagem total da tela.
 */
function painelRolagem(RL, iSel, trechos, analisada) {
  const temRL = !!(RL && RL.ok && Array.isArray(RL.porCurva) && RL.porCurva.length);
  const comVoltas = temRL && RL.porCurva.some(c => c.i === iSel);
  let h = '<div class="cif cif-b' + (comVoltas ? ' com-voltas' : '') + '" data-ci="rolagem" data-ci-rol="' + (temRL ? 'ok' : 'vazio') + '"><div class="cif-topo"><span class="cif-tit">Rolagem<b>onde focar</b></span>' +
    (temRL && RL.somaS != null ? '<span class="cif-rol-um" data-ci="rol-soma">volta típica<b>' + n(RL.somaS, 1) + '<i>s</i></b>custando' +
      (RL.somaTotalS != null ? '<span class="cif-x4"> de ' + n(RL.somaTotalS, 1) + ' s rolando nas curvas</span>' : '') + '</span>' : '') + '</div>';
  if (!temRL) return h + '<div class="cif-pe" style="padding:10px 0;font-size:13px" data-ci="rol-vazio">Sem rolagem medida ainda.</div></div>';
  // escala de desenho (a mesma do painel do Ponto ideal): o fim do tubo = a maior rolagem da tela, no mínimo 1 s
  const mx = Math.max(1, RL.perdaS * 1.5, ...RL.porCurva.map(c => Math.max(c.medianaS || 0, c.medianaTotalS || 0, c.ultima && c.ultima.s != null ? c.ultima.s : 0)));
  const X = (v) => pc(Math.max(0, Math.min(1, v / mx)));
  const N = RL.porCurva.length;
  h += '<div class="cif-rol-g" style="grid-template-rows:repeat(' + N + ',minmax(var(--rl,22px),1fr)) 17px" data-ci="rol-linhas" data-ci-rol-escala="' + mx + '">';
  RL.porCurva.forEach((c, k) => {
    const lin = 'grid-row:' + (k + 1), sel = c.i === iSel, tem = c.medianaS != null;
    h += '<div class="cif-rol-l' + (sel ? ' sel' : '') + '" data-curva="' + trechos.findIndex(t => t.i === c.i) + '" data-ci-rol-curva="' + c.i + '" data-ci-rol-nivel="' + (c.nivel || '') + '" style="--c:' + (NIVEL[c.nivel] || T2) + '">' +
      '<i class="cif-rol-f" style="' + lin + '"></i><span class="cif-rol-k" style="' + lin + '">' + (k + 1) + '</span><b class="cif-rol-n" style="' + lin + '">' + esc(curto(c.nome)) + '</b>' +
      '<span class="cif-rol-t" style="' + lin + '">' + (tem && c.medianaTotalS != null && c.medianaTotalS > c.medianaS ? '<b style="width:' + X(c.medianaTotalS) + '" data-ci-rol-total="' + c.medianaTotalS + '"></b>' : '') +
        (tem ? '<i style="width:' + X(c.medianaS) + '" data-ci-rol-barra="' + c.medianaS + '"></i>' : '') +
        (tem && c.ultima && c.ultima.s != null ? '<u style="left:' + X(c.ultima.s) + '" data-ci-rol-ultima="' + c.ultima.s + '"></u>' : '') + '</span>' +
      (tem ? '<span class="cif-rol-v" style="' + lin + '" data-ci-rol-valor="' + c.i + '">' + n(c.medianaS, 2) + '<i>s</i>' +
        (c.medianaTotalS != null && c.medianaTotalS > c.medianaS ? '<small class="cif-x4" data-ci-rol-de="' + c.medianaTotalS + '">de ' + n(c.medianaTotalS, 1) + '</small>' : '') + '</span>' : '<span class="cif-rol-v q" style="' + lin + '" data-ci-rol-valor="' + c.i + '">sem medida</span>') + '</div>';
  });
  // a meta atravessa todas as linhas, na coluna dos tubos; o nome dela fica numa linha própria embaixo
  h += '<span class="cif-rol-m" style="grid-row:1 / span ' + (N + 1) + '" data-ci="rol-meta" data-ci-rol-meta="' + RL.metaS + '"><i style="left:' + X(RL.metaS) + ';bottom:17px"></i><em style="left:' + X(RL.metaS) + '">meta ' + n(RL.metaS, 2) + ' s</em></span></div>';
  const tSel = (trechos || []).find(t => t.i === iSel);
  h += voltasDaCurva(RL.porCurva.find(c => c.i === iSel), tSel && tSel.ok ? tSel.refVolta : null, analisada);
  const niveis = [...new Set(RL.porCurva.map(c => c.nivel).filter(Boolean))];
  h += '<div class="cif-rol-pe" data-ci="rol-nota"><span class="cif-rol-pe-o">nem freando nem acelerando<span class="cif-x4"> · mediana das voltas válidas</span></span>' +
    (RL.ponderada ? '<span data-ci="rol-apontando"><b></b>apontando na força lateral<span class="cif-x5"> (não custa; perdendo velocidade conta)</span></span>' : '') +
    ['normal', 'atencao', 'perda'].filter(q => niveis.includes(q)).map(q => '<span><i style="background:' + NIVEL[q] + '"></i>' + NIVEL_NOME[q] + '</span>').join('') +
    '<span><u></u>última volta</span></div>';
  return h + '</div>';
}

/**
 * AS VOLTAS DA CURVA MARCADA, dentro do quadro da rolagem (Flávio 11/11 ~19h48, painel p1fast-juntar-rolagem-fases-1950 = A:
 * «Rolagem · onde focar» + «Tempo do trecho por fase» num quadro só). Uma linha por volta VÁLIDA da curva (as MESMAS que fazem a
 * mediana do ranking, `c.voltas` do pacote): a barra = o tempo do trecho por fase, da linha de entrada até a saída (chegando ·
 * pressão, com a altura = a força · trail · rolagem hachurada · acelerando — as cores do gráfico da Frenagem) e o texto
 * «custou X de Y s» (X = a rolagem que custa, Y = a rolagem total) na cor do nível. Escala = a maior volta da curva.
 * Dia longo: só as VOLTAS_NA_ROLAGEM mais recentes cabem no quadro da TV, e o título diz quantas são.
 * STINT LONGO (Flávio 12/11, painel p1fast-50-voltas-0219 item 2 = A: «3 linhas fixas, cada uma com seu papel»): as 3 linhas
 * são MELHOR (a passagem de menor custo da curva, a MESMA «melhor» do formato da freada), ANALISADA (a volta escolhida em cima)
 * e ÚLTIMA. Volta que tem dois papéis ocupa uma linha só e a vaga sobra para a volta ANTERIOR à analisada (ou à última); a
 * analisada sem rolagem medida nesta curva aparece na vaga dela com o aviso. Sem analisada (nenhuma escolhida), as últimas.
 */
const PAPEL = { analisada: ['ANALISADA', LARANJA], melhor: ['MELHOR', VERDE], ultima: ['ÚLTIMA', T1], anterior: ['ANTERIOR', T3] };
const ORDEM_PAPEL = ['melhor', 'anterior', 'analisada', 'ultima'];
/** quem entra nas 3 linhas e com que papel — [{ v (a volta do pacote, ou null), volta, papeis: [...] }] na ordem da tela */
export function voltasComPapel(vs, melhorV, analisadaV, n = VOLTAS_NA_ROLAGEM) {
  vs = (vs || []).filter(Boolean);
  if (!vs.length && analisadaV == null) return [];
  const linhas = [];
  const pos = (volta) => linhas.find(l => l.volta === volta);
  const por = (v, papel, volta) => { if (!v && volta == null) return; const x = pos(v ? v.volta : volta); if (x) x.papeis.push(papel); else linhas.push({ v: v || null, volta: v ? v.volta : volta, papeis: [papel] }); };
  const ult = vs[vs.length - 1] || null;
  const mel = vs.find(v => v.volta === melhorV) || (vs.length ? vs.reduce((a, b) => ((b.custaS ?? Infinity) < (a.custaS ?? Infinity) ? b : a)) : null);
  if (analisadaV == null) {
    // ninguém escolheu volta: as n mais recentes, como sempre foi
    vs.slice(-n).forEach(v => por(v, v === ult ? 'ultima' : 'anterior'));
    return linhas;
  }
  const ana = vs.find(v => v.volta === analisadaV) || null;
  por(mel, 'melhor'); por(ana, 'analisada', ana ? null : analisadaV); por(ult, 'ultima');
  // vaga que sobrou: a volta logo antes da analisada (ou da última), depois a logo depois
  const base = ana || ult, k0 = base ? vs.indexOf(base) : vs.length;
  for (let d = 1; linhas.length < n && d < vs.length + 1; d++) {
    for (const k of [k0 - d, k0 + d]) if (linhas.length < n && k >= 0 && k < vs.length && !pos(vs[k].volta)) por(vs[k], 'anterior');
  }
  const rank = (l) => Math.min(...l.papeis.map(q => ORDEM_PAPEL.indexOf(q)));
  return linhas.sort((a, b) => rank(a) - rank(b) || a.volta - b.volta);
}
export const VOLTAS_NA_ROLAGEM = 3;
const FASES = [['chegando', 'rgba(245,240,224,.10)'], ['pressao', 'rgba(255,92,92,.85)'], ['trail', 'rgba(255,179,71,.7)'], ['rolagem', null], ['acelerando', 'rgba(91,211,138,.45)']];
function voltasDaCurva(c, melhorV, analisadaV) {
  if (!c) return '';
  const vs = (c.voltas || []).filter(Boolean), linhas = voltasComPapel(vs, melhorV, analisadaV), mostra = linhas.filter(l => l.v).map(l => l.v);
  let h = '<div class="cif-rv" data-ci="rol-voltas" data-ci-rol-voltas-curva="' + c.i + '" data-ci-rol-voltas-n="' + vs.length + '">' +
    // na TV 16:9 (caixa estreita) o «Voltas da» e o «últimas» saem (.cif-x4) e o nome encolhe com «…» antes da legenda
    // dia longo: o aviso do corte toma o lugar da legenda das fases (as mesmas cores do gráfico da Frenagem) e o
    // nome da curva fica inteiro (medido 11/11: com a legenda, «RETA OPOSTA» virava «RE…»)
    '<div class="cif-rv-t' + (vs.length > mostra.length ? ' corte' : '') + '"><span class="cif-rot cif-rv-n"><span class="cif-x4">Voltas da </span><b>' + esc(curto(c.nome)) + '</b></span>' +
      (vs.length > mostra.length ? '<em class="cif-rot" data-ci="rol-voltas-corte">· ' + mostra.length + (analisadaV == null ? '<span class="cif-x4"> últimas</span>' : '') + ' de ' + vs.length + '</em>' : '') +
    '<span class="cif-rv-k">' +
      '<span><i style="background:rgba(255,92,92,.85)"></i>pressão</span><span><i style="background:rgba(255,179,71,.7)"></i>trail</span><span><i class="rolagem"></i>rolando</span><span><i style="background:rgba(91,211,138,.45)"></i>acelerando</span></span></div>';
  if (!linhas.length) return h + '<div class="cif-rv-q" data-ci="rol-voltas-vazio">sem volta válida com rolagem medida</div></div>';
  const soma = (f) => FASES.reduce((s, q) => s + (f[q[0]] || 0), 0);
  const tot = Math.max(0.1, ...mostra.map(v => (v.fases ? soma(v.fases) : 0)));
  // altura da linha e da barra por variável (--rv-l / --rv-b; padrão 13 / 10): a Frenagem da TV usa 20 / 15 (12/11, bloco +35%)
  h += '<div class="cif-rv-g" style="grid-template-rows:repeat(' + linhas.length + ',var(--rv-l,13px))">';
  linhas.forEach(L => {
    // o papel da linha (o primeiro na ordem ANALISADA > MELHOR > ÚLTIMA > ANTERIOR) e a volta
    const pp = ['analisada', 'melhor', 'ultima', 'anterior'].find(q => L.papeis.includes(q)), [nome, corP] = PAPEL[pp];
    const rot = (analisadaV != null ? '<em class="cif-rv-p" style="color:' + corP + '" data-ci-rol-papel="' + L.papeis.join(' ') + '">' + nome + '</em>' : '');
    if (!L.v) {
      h += '<span class="cif-rv-v" data-ci-rol-volta="' + L.volta + '">' + rot + 'V' + L.volta + '</span><span class="cif-rv-b"><em data-ci="rol-volta-sem-rolagem">sem rolagem medida nesta curva</em></span><span class="cif-rv-c"></span>';
      return;
    }
    const v = L.v;
    const cor = NIVEL[v.nivel] || T2, aG = Math.max(0.35, Math.min(1, Math.abs(v.intensidadeG || 0) / 0.8));
    h += '<span class="cif-rv-v' + (v.ultima ? ' u' : '') + '" data-ci-rol-volta="' + v.volta + '">' + rot + 'V' + v.volta + '</span><span class="cif-rv-b">' + (!v.fases ? '<em data-ci="rol-volta-sem-fases">sem tempo por fase medido</em>' :
      FASES.map(([q, fundo]) => {
        const w = (v.fases[q] || 0) / tot * 100; if (w <= 0) return '';
        return '<i class="' + q + '" data-ci-fase="' + q + '" style="width:' + w.toFixed(2) + '%' + (fundo ? ';background:' + fundo : '') + (q === 'pressao' ? ';height:' + (aG * 100).toFixed(0) + '%' : '') + '"></i>';
      }).join('')) + '</span>' +
      '<span class="cif-rv-c" style="color:' + cor + '" data-ci-rol-custou="' + v.custaS + '" data-ci-rol-de="' + v.totalS + '" data-ci-rol-volta-nivel="' + (v.nivel || '') + '">custou <b>' + n(v.custaS, 2) + '</b> de ' + n(v.totalS, 2) + ' s</span>';
  });
  return h + '</div></div>';
}

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// AS 3 PEÇAS DA PISADA NA TELA ÚNICA (Flávio 10/11 19h04, painel p1fast-ponto-tela-unica-1832 = B «Entram na tela única»;
// 19h1x: «coloque os dois objetos onde freou e curva rápida x saída forte no mesmo padrão gráfico do formato da freada»):
// «Onde freou × quanto custou», «Curva rápida × saída forte» e a faixa das passagens (freou · saída · custo), desenhados
// aqui no padrão das caixas .cif — linhas num SVG esticado, pontos e nomes em HTML por cima. Os dados são REPASSE do
// trecho do pacote do Ponto ideal (`ctx.ponto`, a mesma conta de cerebro-frenagem-custo.js): aqui só escala de desenho e
// texto. Voltas desenhadas = as 5 melhores + as 5 últimas do trecho (sem repetir) + a melhor + a FEITA do sólido, quando ela
// não está em nenhuma das duas listas; sem a camada Calor.
// Cores: verde = a melhor · laranja = a FEITA do sólido ao lado (a mesma volta nas 3 peças) · claro = as 5 melhores ·
// anel azul-céu = as que só estão nas últimas · vermelho = o ideal teórico.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const CEU = '#7DD3FC';
// O quadro dos dois gráficos muda de tamanho com a tela (medido 10/11: 346 × 146 na TV 16:9 até 461 × 162 na janela larga) e o
// nome de cada volta é posto aqui, sem tela para medir: um lugar só vale se estiver livre em TODOS estes tamanhos.
const QUADRO_W = [340, 440, 540, 660], QUADRO_H = [140, 172];
const COR_PAPEL = { melhor: VERDE, feita: LARANJA, cinco: T1, ultima: CEU };
const passo = (r) => { for (const p of [0.05, 0.1, 0.2, 0.5, 1, 2, 5]) if (r / p <= 5) return p; return 10; };
const lim = (v) => Math.max(0, Math.min(1, v));

/**
 * as voltas que as 3 peças mostram, conforme os botões ligados (ver MODO_PADRAO): na frente as 5 melhores (da melhor para a
 * 5ª) — ou, só com «5 últimas», a melhor sozinha, como referência — e, depois, as últimas que não estão na frente, na ordem
 * das voltas. A FEITA do sólido é a volta que está sendo olhada e aparece SEMPRE nas 3 peças: quando ela não está entre as
 * voltas dos botões ligados (ex.: quando a melhor está entre as 5 últimas, as comparadas do sólido vão até a 6ª volta mais
 * recente — medido 10/11 no dia de pista de 30 passagens: 4 de 7 curvas tinham um botão da FEITA sem ponto nem coluna; ou só
 * «5 melhores» ligado e a feita é uma das últimas) ela entra junto das últimas, na ordem das voltas, e `extra` diz qual foi.
 */
function voltasDaPisada(tp, feitaV, modo) {
  const M = modoDe(modo), cinco = tp.cinco || [], ult = tp.ultimas || [];
  const mel = tp.melhor ? tp.melhor.volta : cinco.length ? cinco[0] : null;
  const frente = M.cinco ? cinco.slice() : mel != null ? [mel] : [];
  const resto = (M.ultimas ? ult : []).filter((v) => !frente.includes(v));
  const extra = feitaV != null && !frente.includes(feitaV) && !resto.includes(feitaV) && (tp.passagens || []).some((p) => p.volta === feitaV && p.valida) ? feitaV : null;
  if (extra != null) resto.push(extra);
  resto.sort((a, b) => a - b);
  return { cinco, ult, ordem: frente.concat(resto), extra, modo: M };
}
/** a coluna estreita da Frenagem (320 px na TV; Flávio 12/11, stint de até 50 voltas): 5 melhores + 5 últimas + a FEITA
 *  eram até 11 colunas e os números colavam («124,6124,6»). Ali: as 5 melhores, a FEITA (a volta analisada) e a ÚLTIMA. */
function pisadaEstreita(tp, feitaV) {
  const Q = voltasDaPisada(tp, feitaV, { cinco: true, ultimas: false }), ult = tp.ultimas || [], u = ult[ult.length - 1];
  if (u != null && !Q.ordem.includes(u)) { const frente = Q.ordem.slice(0, (Q.cinco || []).length || 1), resto = Q.ordem.slice(frente.length).concat([u]).sort((a, b) => a - b); Q.ordem = frente.concat(resto); }
  return Q;
}
const papelDe = (p, Q, feitaV) => (p.melhor ? 'melhor' : p.volta === feitaV ? 'feita' : Q.cinco.includes(p.volta) ? 'cinco' : 'ultima');

/**
 * o nome de cada volta ao lado do ponto dela: um deslocamento em px a partir do ponto — o primeiro lugar colado ao ponto
 * (direita, esquerda, acima, abaixo, diagonais) que fica dentro do quadro e não cai em cima de outro ponto, de outro nome
 * nem de um texto fixo do quadro. Em dia de pista são até 10 voltas num quadro pequeno e nem todo nome tem lugar: a melhor
 * e a feita escolhem primeiro, depois as 5 melhores, depois as últimas; a volta que ficou sem lugar livre fica SEM nome
 * (o ponto continua lá, na cor do papel, e os números dela estão na faixa das passagens) — nome em cima de nome não se lê.
 * `fixos` = funções (largura, altura do quadro) → retângulo [x, y, largura, altura]; `leves` = idem, para o que é melhor
 * não cobrir mas pode (as cápsulas, a linha do ideal): só se respeitam enquanto houver lugar que as respeite.
 * Devolve, por ponto, { dx, dy } ou null (sem nome).
 */
const ORDEM_NOME = { melhor: 0, feita: 1, cinco: 2, ultima: 3 };
const LADOS_NOME = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 1], [-1, -1], [-1, 1]];
// só para a melhor e a feita (as duas que nunca ficam sem nome): um passo mais longe, quando o ponto está no meio de um bolo —
// a cor do nome (verde, laranja) é única no quadro e liga o nome ao ponto mesmo sem encostar
const LADOS_LONGE = [[2, 0], [-2, 0], [0, -2], [0, 2], [2, -1], [2, 1], [-2, -1], [-2, 1], [1, -2], [1, 2], [-1, -2], [-1, 2]];
function rotular(pts, fixos, leves) {
  const cruza = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  const lugar = pts.map(() => null), postos = [];
  const caixa = (W, H, p, c) => [p.x * W + c.dx - c.w / 2, p.y * H + c.dy - c.h / 2, c.w, c.h];
  const ordem = pts.map((p, k) => k).sort((a, b) => (ORDEM_NOME[pts[a].papel] - ORDEM_NOME[pts[b].papel]) || a - b);
  for (const k of ordem) {
    const p = pts[k], w = p.txt.length * 7.4 + 4, h = 14;
    const forte = ORDEM_NOME[p.papel] <= 1;
    const cands = (forte ? LADOS_NOME.concat(LADOS_LONGE) : LADOS_NOME).map(([ax, ay]) => ({ w, h,
      dx: Math.round(Math.sign(ax) * (w / 2 + 11 + (Math.abs(ax) - 1) * (w + 6))), dy: Math.abs(ay) === 2 ? ay * 14 : ay * (ax ? 12 : 15) }));
    const serve = (c, comLeves, comVizinhos) => QUADRO_W.every((W) => QUADRO_H.every((H) => {
      const r = caixa(W, H, p, c);
      if (r[0] < 0 || r[0] + r[2] > W || r[1] < 0 || r[1] + r[3] > H) return false;
      if (!comVizinhos) return true;
      if (pts.some((q, j) => j !== k && cruza(r, [q.x * W - 8, q.y * H - 8, 16, 16]))) return false;
      if (postos.some((o) => cruza(r, caixa(W, H, pts[o.k], o)))) return false;
      if ((fixos || []).some((f) => cruza(r, f(W, H)))) return false;
      return !comLeves || !(leves || []).some((f) => cruza(r, f(W, H)));
    }));
    let c = cands.find((x) => serve(x, true, true)) || cands.find((x) => serve(x, false, true));
    // a melhor e a feita nunca ficam sem nome: sem lugar livre, o primeiro que cabe no quadro
    if (!c && forte) c = cands.find((x) => serve(x, false, false)) || cands[0];
    if (c) { lugar[k] = { dx: c.dx, dy: c.dy }; postos.push({ k, dx: c.dx, dy: c.dy, w, h }); }
  }
  return lugar;
}

/** os pontos (esferas) e os nomes das voltas, em HTML por cima do quadro */
function pontosDoQuadro(pts, fixos, qual, leves) {
  const lugar = rotular(pts, fixos, leves);
  // de trás para a frente: últimas · 5 melhores · feita · melhor
  const ordem = { ultima: 0, cinco: 1, feita: 2, melhor: 3 };
  return pts.map((p, k) => ({ p, l: lugar[k] })).sort((a, b) => ordem[a.p.papel] - ordem[b.p.papel]).map(({ p, l }) =>
    '<i class="cif-pp ' + p.papel + '" style="--c:' + COR_PAPEL[p.papel] + ';left:' + pc(p.x) + ';top:' + pc(p.y) + '" data-ci-p' + qual + '="' + p.volta + '" data-ci-papel="' + p.papel + '"></i>' + (!l ? '' :
    '<span class="cif-pv ' + p.papel + '" style="--c:' + COR_PAPEL[p.papel] + ';left:' + pc(p.x) + ';top:' + pc(p.y) + ';--dx:' + l.dx + 'px;--dy:' + l.dy + 'px" data-ci-n' + qual + '="' + p.volta + '">' + p.txt + '</span>')).join('');
}
const svgQ = (miolo, qual) => '<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" data-pix="ci-' + qual + '">' + miolo + '</svg>';
const semPisada = (qual, tit, txt) => '<div class="cif cif-b cif-p" data-ci="pisada-' + qual + '" data-ci-n="0"><div class="cif-topo">' + tit + '</div><div class="cif-pe" style="padding:10px 0;font-size:13px" data-ci="pisada-' + qual + '-vazio">' + txt + '</div></div>';

/**
 * ONDE FREOU × QUANTO CUSTOU: cada volta é um ponto — para a direita freou mais tarde, para cima custou menos (a melhor
 * fica na linha verde do zero). A cápsula que desce do zero até o ponto é o tempo perdido: a parte clara na curva, a
 * parte cheia na reta até a curva seguinte. Faixa verde = onde a freada paga (a tendência, quando já vale; senão a
 * melhor ± 5 m); a linha verde curva = a tendência do custo pelo ponto de freada.
 */
function caixaOndeFreou(tp, igualS, feitaV, modo) {
  const tit = '<span class="cif-tit">Onde freou<b>quanto custou</b></span>';
  const Q = voltasDaPisada(tp, feitaV, modo), mel = tp.melhor;
  const ps = (tp.passagens || []).filter((p) => p.valida && p.freou && p.pisouM != null && p.deltaS != null && (p.melhor || Q.ordem.includes(p.volta)));
  if (!mel || !ps.length) return semPisada('a', tit, 'Sem passagem válida com freada medida nesta curva.');
  const td = tp.tendencia && tp.tendencia.curva ? tp.tendencia : null, fx = tp.faixa || null;
  const dc = (p) => (p.curvaS == null || mel.curvaS == null ? null : p.curvaS - mel.curvaS);
  const xs = ps.map((p) => p.pisouM), ys = [0, igualS || 0];
  for (const p of ps) { ys.push(p.deltaS); if (dc(p) != null) ys.push(dc(p)); }
  if (fx) xs.push(fx.deM, fx.ateM);
  if (td) for (const c of td.curva) xs.push(c.m);
  const a0 = Math.min(...xs) - 5, a1 = Math.max(...xs) + 5;
  let b0 = Math.min(...ys), b1 = Math.max(...ys);
  const fol = Math.max((b1 - b0) * 0.14, 0.03); b0 -= fol; b1 += fol;
  const X = (v) => (v - a0) / (a1 - a0), Y = (v) => (v - b0) / (b1 - b0);   // 0 em cima: custar menos = mais alto
  let s = '', eixos = '';
  const pm = a1 - a0 > 160 ? 50 : a1 - a0 > 90 ? 20 : 10;
  for (let g = Math.ceil(a0 / pm) * pm; g <= a1; g += pm) {
    s += '<path d="M' + sx(X(g)) + ' 0V1000" stroke="rgba(245,240,224,.06)" fill="none"' + NS + '/>';
    eixos += '<span class="cif-ex" style="left:' + pc(X(g)) + '" data-ci-ex="' + g + '">' + mt(g) + '</span>';
  }
  const st = passo(b1 - b0);
  for (let v = Math.ceil(b0 / st - 1e-9) * st; v <= b1 + 1e-9; v += st) {
    const zero = Math.abs(v) < 1e-9;
    if (!zero) s += '<path d="M0 ' + sx(Y(v)) + 'H1000" stroke="rgba(245,240,224,.05)" fill="none"' + NS + '/>';
    eixos += '<span class="cif-ey' + (zero ? ' z' : '') + '" style="top:' + pc(Y(v)) + '" data-ci-ey="' + v.toFixed(2) + '">' + (zero ? '0' : sg(v, st < 0.1 ? 2 : 1)) + '</span>';
  }
  if (igualS) s += '<rect x="0" y="' + sx(Y(0)) + '" width="1000" height="' + sx(Y(igualS) - Y(0)) + '" fill="rgba(63,224,140,.07)" data-ci="a-empate"/>';
  if (fx) {
    const f0 = lim(X(fx.deM)), f1 = lim(X(fx.ateM));
    s += '<rect x="' + sx(f0) + '" y="0" width="' + sx(Math.max(0.004, f1 - f0)) + '" height="1000" fill="rgba(63,224,140,.075)" data-ci="a-faixa" data-ci-faixa="' + fx.deM + ' ' + fx.ateM + '"/>' +
      '<path d="M' + sx(f0) + ' 0V1000M' + sx(f1) + ' 0V1000" stroke="' + VERDE + '" stroke-opacity=".45" stroke-dasharray="3 3" fill="none"' + NS + '/>';
  }
  if (td) {
    const d = td.curva.map((c, k) => (k ? 'L' : 'M') + sx(X(c.m)) + ' ' + sx(Y(c.s - mel.totalS))).join('');
    s += '<path d="' + d + '" fill="none" stroke="' + VERDE + '" stroke-opacity=".16" stroke-width="7" stroke-linejoin="round"' + NS + '/>' +
      '<path d="' + d + '" fill="none" stroke="' + VERDE + '" stroke-opacity=".9" stroke-width="2" stroke-linejoin="round"' + NS + ' data-ci="a-tendencia"/>';
  }
  s += '<path d="M0 ' + sx(Y(0)) + 'H1000" stroke="' + VERDE + '" stroke-opacity=".6" fill="none"' + NS + ' data-ci="a-zero"/>';
  // a cápsula do tempo perdido de cada volta (menos a melhor): do zero até a parte da curva, e dali até o custo
  let caps = '';
  const cap = (de, ate, cor, qual, volta) => (Math.abs(ate - de) < 1e-9 ? '' :
    '<i class="cif-cap" style="--c:' + cor + ';top:' + pc(Math.min(Y(de), Y(ate))) + ';height:' + pc(Math.abs(Y(ate) - Y(de))) + '" data-ci-cap="' + qual + '" data-ci-cap-volta="' + volta + '"></i>');
  for (const p of ps) {
    if (p.melhor) continue;
    const c = dc(p);
    caps += '<span class="cif-capx" style="left:' + pc(X(p.pisouM)) + '">' + (c == null ? cap(0, p.deltaS, LARANJA, 'reta', p.volta) : cap(0, c, 'rgba(255,140,66,.5)', 'curva', p.volta) + cap(c, p.deltaS, LARANJA, 'reta', p.volta)) + '</span>';
  }
  const pts = ps.map((p) => ({ volta: p.volta, papel: papelDe(p, Q, feitaV), x: lim(X(p.pisouM)), y: lim(Y(p.deltaS)), txt: 'V' + p.volta }));
  const y0 = lim(Y(0)), leves = ps.filter((p) => !p.melhor).map((p) => { const x = lim(X(p.pisouM)), y = lim(Y(p.deltaS)); return (W, H) => [x * W - 5, Math.min(y0, y) * H, 10, Math.abs(y - y0) * H]; });
  return '<div class="cif cif-b cif-p" data-ci="pisada-a" data-ci-n="' + ps.length + '"><div class="cif-topo">' + tit + '<span class="cif-nota">frear mais tarde →</span></div>' +
    '<div class="cif-pl"><div class="cif-pl-q" data-ci="a-quadro" data-ci-ax="' + a0 + ' ' + a1 + '" data-ci-ay="' + b0 + ' ' + b1 + '">' + svgQ(s, 'a') + caps + pontosDoQuadro(pts, null, 'a', leves) + eixos + '</div></div>' +
    '<div class="cif-rol-pe" data-ci="a-nota"><span>m da entrada × s acima da melhor</span><span><i style="background:rgba(255,140,66,.5);border-radius:2px"></i>perdido na curva</span>' +
    '<span><i style="background:' + LARANJA + ';border-radius:2px"></i>na reta até ' + esc(curto(tp.ateNome)) + '</span><span><i style="background:' + VERDE + ';border-radius:2px;opacity:.6"></i>' + (td && td.vale ? 'faixa ideal' : 'faixa da melhor ± 5 m') + '</span></div></div>';
}

/**
 * CURVA RÁPIDA × SAÍDA FORTE: cada volta é um ponto — para a direita a curva foi mais rápida, para cima a saída foi mais
 * forte; o canto de cima à direita é o bom. As linhas inclinadas ligam os pontos de MESMO custo (a reta converte km/h de
 * saída em segundos): a verde cheia é o custo da melhor. A linha vermelha é a saída do ideal teórico, quando já vale.
 */
function caixaCompromisso(tp, feitaV, modo) {
  const tit = '<span class="cif-tit">Curva rápida<b>saída forte</b></span>';
  const c = tp.compromisso, Q = voltasDaPisada(tp, feitaV, modo);
  if (!c || !tp.peso) return semPisada('b', tit, 'Sem passagem válida medida nesta curva.');
  const TE = tp.gIdeal && tp.gIdeal.vale && tp.gIdeal.kmhTopo != null ? tp.gIdeal : null;
  const ps = (tp.passagens || []).filter((p) => p.valida && p.curvaS != null && p.kmhSaida != null && (p.melhor || Q.ordem.includes(p.volta)));
  // o enquadramento é o dos botões ligados (a conta dá um para as 5 melhores e outro para as 5 últimas com a melhor): só um
  // ligado, o quadro aproxima as voltas dele em vez de deixá-las espremidas na escala das duas listas
  const cx = [...(Q.modo.cinco ? [c.cinco || c] : []), ...(Q.modo.ultimas ? [c.ultimas || c] : [])];
  let e = { sDe: Math.min(...cx.map((q) => q.sDe)), sAte: Math.max(...cx.map((q) => q.sAte)), kDe: Math.min(...cx.map((q) => q.kDe)), kAte: Math.max(...cx.map((q) => q.kAte)) };
  // a feita que veio de fora das 5 melhores e das 5 últimas pode cair fora desse enquadramento (ou colada na borda dele): a
  // escala abre até ela com folga — a mínima que a conta dá às outras (0,1 s e 1 km/h) ou o que a deixe a uns 15% da borda,
  // longe dos textos de baixo e com lugar para o nome. Sem isso o ponto dela ficaria preso na borda, no lugar errado.
  const fe = Q.extra == null ? null : ps.find((p) => p.volta === Q.extra);
  if (fe) {
    const abre = (lo, hi, v, pad, casas) => { const r = (x) => Math.round(x * casas) / casas;
      return [Math.min(lo, r(v - Math.max(pad, 0.18 * (hi - v)))), Math.max(hi, r(v + Math.max(pad, 0.18 * (v - lo))))]; };
    const [sDe, sAte] = abre(e.sDe, e.sAte, fe.curvaS, 0.1, 100), [kDe, kAte] = abre(e.kDe, e.kAte, fe.kmhSaida, 1, 10);
    e = { sDe, sAte, kDe, kAte };
  }
  if (TE) e ={ ...e, kDe: Math.min(e.kDe, TE.kmhTopo - 1), kAte: Math.max(e.kAte, TE.kmhTopo + 1) };
  if (e.sAte - e.sDe < 1e-6) e = { ...e, sDe: e.sDe - 0.05, sAte: e.sAte + 0.05 };
  if (e.kAte - e.kDe < 1e-6) e = { ...e, kDe: e.kDe - 1, kAte: e.kAte + 1 };
  const X = (v) => (e.sAte - v) / (e.sAte - e.sDe), Y = (k) => (e.kAte - k) / (e.kAte - e.kDe);   // curva mais rápida à direita, saída mais forte em cima
  let s = '', textos = '';
  const fixos = [(W) => [W - 78, 0, 78, 19]], leves = [];   // o selo «MELHOR ↗» do canto
  for (const l of c.linhas || []) {
    const xA = X(l.c + tp.peso * e.kDe), xB = X(l.c + tp.peso * e.kAte), zero = Math.abs(l.deltaS) < 1e-9;
    s += '<path d="M' + sx(xA) + ' 1000L' + sx(xB) + ' 0" fill="none" stroke="' + (zero ? VERDE : 'rgba(245,240,224,.11)') + '"' + (zero ? ' stroke-opacity=".8" stroke-width="1.6"' : ' stroke-dasharray="4 4"') + NS + ' data-ci-iso="' + l.deltaS + '"/>';
    if (!zero && Math.abs(l.deltaS) <= 0.3 + 1e-9 && xA > 0.1 && xA < 0.86) {
      textos += '<span class="cif-iso" style="left:' + pc(xA) + '">' + sg(l.deltaS, 1) + ' s</span>';
      fixos.push((W, H) => [xA * W + 2, H - 16, 44, 16]);
    }
  }
  const pts = ps.map((p) => ({ volta: p.volta, papel: papelDe(p, Q, feitaV), x: lim(X(p.curvaS)), y: lim(Y(p.kmhSaida)), txt: 'V' + p.volta }));
  if (TE) {
    // o nome da linha do ideal: encostado à direita ou à esquerda, acima ou abaixo da linha — o primeiro lugar que não tem
    // ponto de volta por baixo nem cai no selo do canto, em todos os tamanhos do quadro (as voltas costumam se juntar NA
    // linha do ideal, à direita: medido 10/11 com 30 passagens, os pontos cobriam o nome)
    const yt = lim(Y(TE.kmhTopo)), txt = 'SAÍDA IDEAL ' + n(TE.kmhTopo, 1) + ' · G ' + n(TE.gTopo, 2), lw = txt.length * 6.7 + 4;
    const cruza = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
    const caixa = (L) => (W, H) => [L.d ? W - 16 - lw : 10, yt * H + (L.cima ? -17 : 3), lw, 14];
    const lugares = (yt > 0.2 ? [true, false] : [false, true]).flatMap((cima) => [{ d: true, cima }, { d: false, cima }]);
    const livre = (L) => QUADRO_W.every((W) => QUADRO_H.every((H) => { const r = caixa(L)(W, H);
      return r[1] >= 0 && r[1] + r[3] <= H && !fixos.some((f) => cruza(r, f(W, H))) && !pts.some((q) => cruza(r, [q.x * W - 8, q.y * H - 8, 16, 16])); }));
    const L = lugares.find(livre) || lugares[0];
    s += '<path d="M0 ' + sx(yt) + 'H1000" fill="none" stroke="' + IDEAL + '" stroke-width="1.6" stroke-dasharray="6 4"' + NS + ' data-ci="b-ideal" data-ci-ideal-kmh="' + TE.kmhTopo + '"/>';
    textos += '<span class="cif-idl' + (L.d ? '' : ' e') + '" style="top:' + pc(yt) + ';--dy:' + (L.cima ? -10 : 10) + 'px" data-ci="b-ideal-nome" data-ci-ideal-lugar="' + (L.d ? 'direita' : 'esquerda') + (L.cima ? ' acima' : ' abaixo') + '">' + txt + '</span><i class="cif-los" style="top:' + pc(yt) + '"></i>';
    fixos.push(caixa(L));
    leves.push((W, H) => [0, yt * H - 3, W, 6]);
  }
  const eixos = '<span class="cif-ey" style="top:0;transform:none" data-ci-ey="' + e.kAte + '">' + n(e.kAte, 1) + '</span><span class="cif-ey" style="top:auto;bottom:0;transform:none" data-ci-ey="' + e.kDe + '">' + n(e.kDe, 1) + '</span>' +
    '<span class="cif-ey u" style="top:50%">km/h</span>' +
    '<span class="cif-ex" style="left:0;transform:none" data-ci-ex="' + e.sAte + '">' + n(e.sAte, 2) + ' s</span><span class="cif-ex" style="left:auto;right:0;transform:none" data-ci-ex="' + e.sDe + '">' + n(e.sDe, 2) + ' s</span>';
  return '<div class="cif cif-b cif-p" data-ci="pisada-b" data-ci-n="' + ps.length + '"><div class="cif-topo">' + tit + '<span class="cif-nota" data-ci="b-nota">' + n(c.kmhPorS, 1) + ' km/h de saída = 1 s</span></div>' +
    '<div class="cif-pl"><div class="cif-pl-q b" data-ci="b-quadro" data-ci-bx="' + e.sAte + ' ' + e.sDe + '" data-ci-by="' + e.kAte + ' ' + e.kDe + '">' + svgQ(s, 'b') + '<b class="cif-canto">MELHOR ↗</b>' + textos + pontosDoQuadro(pts, fixos, 'b', leves) + eixos + '</div></div>' +
    '<div class="cif-rol-pe" data-ci="b-nota-pe"><span>curva mais rápida →</span><span>linha tracejada = custo igual</span>' + (TE ? '<span><i style="background:' + IDEAL + ';border-radius:1px;transform:rotate(45deg)"></i>ideal teórico</span>' : '') + '</div></div>';
}

/**
 * AS PASSAGENS (a tabela freou · saída · custo, deitada): uma coluna por volta — as 5 melhores e, depois, as últimas que
 * não estão nelas — com as mesmas cores dos pontos. Até 6 voltas os números vão completos; acima disso, enxutos (metro
 * inteiro, custo sem o «+», rótulo da linha sem a unidade) para as 10 colunas caberem na TV 16:9. A unidade sai do rótulo
 * porque «SAÍDA km/h» mandava na largura da 1ª coluna: medido 10/11 na TV com 10 voltas, cada número tinha 33,5 px, as
 * saídas de 5 letras («101,6») ficavam a 3,4 px uma da outra (meia letra) e passavam 0,6 px da própria casa. As unidades
 * seguem nos dois gráficos logo acima (m × s · km/h). As voltas comparadas no sólido são botões da FEITA.
 */
function faixaPassagens(tp, feitaV, comps, modo, estreita) {
  const Q = estreita ? pisadaEstreita(tp, feitaV) : voltasDaPisada(tp, feitaV, modo), ps = Q.ordem.map((v) => (tp.passagens || []).find((p) => p.volta === v)).filter(Boolean), M = Q.modo;
  const sub = !(tp.validas > 5) ? 'freou · saída · custo' : estreita ? '5 melhores de ' + tp.validas + ' + a última' : M.cinco && M.ultimas ? '5 melhores de ' + tp.validas + ' + últimas' : M.cinco ? '5 melhores de ' + tp.validas : '5 últimas + a melhor';
  const tit = '<span class="cif-tit">Passagens<b>' + sub + '</b></span>';
  if (!ps.length) return semPisada('tab', tit, 'Sem passagem medida nesta curva.');
  const denso = ps.length > 6, cel = (qual, p, txt, cls) => '<span class="' + (cls || '') + '" data-ci-t' + qual + '="' + p.volta + '">' + txt + '</span>';
  const lin = (rot, un, f) => '<span class="cif-tr">' + rot + (un && !denso ? '<i>' + un + '</i>' : '') + '</span>' + ps.map(f).join('');
  let h = '<div class="cif cif-b cif-p cif-tb" data-ci="pisada-tab" data-ci-n="' + ps.length + '"><div class="cif-topo">' + tit +
    '<span class="cif-rol-pe" style="margin:0"><span><i style="background:' + VERDE + '"></i>melhor</span><span><i style="background:' + LARANJA + '"></i>feita</span>' +
    (ps.some((p) => papelDe(p, Q, feitaV) === 'ultima') ? '<span><i style="background:transparent;box-shadow:inset 0 0 0 1.5px ' + CEU + '"></i>' + (M.cinco ? 'só nas últimas' : 'fora das 5 melhores') + '</span>' : '') + '</span></div>' +
    '<div class="cif-tg' + (denso ? ' denso' : '') + '" style="grid-template-columns:auto repeat(' + ps.length + ',minmax(0,1fr))" data-ci="tab-grade">';
  h += '<span class="cif-tr"></span>' + ps.map((p) => {
    const papel = papelDe(p, Q, feitaV), bot = !p.melhor && comps.includes(p.volta);
    return '<span class="cif-tv ' + papel + '" style="--c:' + COR_PAPEL[papel] + '" data-ci-tvolta="' + p.volta + '" data-ci-papel="' + papel + '"' +
      (bot ? ' data-ci-feita="' + p.volta + '" data-volta="' + p.volta + '"' : '') + '>V' + p.volta + '</span>';
  }).join('');
  h += lin('FREOU', 'm', (p) => cel('freou', p, p.pisouM == null ? '—' : (p.pisouM < 0 ? '−' : '') + n(p.pisouM, denso ? 0 : 1)));
  h += lin('SAÍDA', 'km/h', (p) => cel('saida', p, p.kmhSaida == null ? '—' : n(p.kmhSaida, 1)));
  h += lin('CUSTO', 's', (p) => cel('custo', p, p.totalS == null || p.deltaS == null ? (p.melhor ? '0,00' : '—') : p.melhor ? '0,00' : (denso ? n(p.deltaS, 2) : sg(p.deltaS, 2)), p.melhor ? 'm' : p.empate ? 'e' : ''));
  return h + '</div></div>';
}

/**
 * @param {object} C     pacote de analisarCurvaInteira (ou null)
 * @param {number} iSel  índice da curva escolhida (o mesmo dos botões de curva da aba)
 * @param {object} ctx   { feita?: volta escolhida (senão vale o botão clicado e, sem clique, a comparada mais recente);
 *                         ponto?: o pacote do Ponto ideal — com ele a tela ganha a coluna do meio (onde freou × quanto
 *                         custou · curva rápida × saída forte · as passagens); sem ele fica nas duas colunas de antes;
 *                         modo?: { cinco, ultimas } — os botões «5 melhores» e «5 últimas» (sem ele, os dois ligados) }.
 *                       A rolagem vem dentro do pacote (`C.rolagem`). `ctx.mapa`, que a TV ainda manda, não é mais usado
 *                       (o mapa pequeno saiu desta tela).
 */
export function htmlCurvaInteira(C, iSel, ctx) {
  if (!C || !C.ok) {
    return '<div class="tvv-vazio" data-pix="curva-inteira-vazio"><div class="tvv-tit">Curva inteira</div><div class="g">' +
      esc(C && C.motivo ? 'Ainda sem conta: ' + C.motivo + '.' : 'Esta origem não traz a página da volta: abra um dia gravado ou espere o carro fechar a volta.') + '</div></div>';
  }
  const i = Math.max(0, Math.min(C.trechos.length - 1, iSel || 0)), t = C.trechos[i];
  const semT = '<div class="cif-pe" style="padding:14px 0;font-size:13px">' + esc(curto(t.nome)) + ': ' + esc(t.motivo || 'sem passagem para comparar') + '.</div>';
  const feitaPedida = ctx && ctx.feita != null ? ctx.feita : feitaEscolhida;
  const P = ctx && ctx.ponto && Array.isArray(ctx.ponto.trechos) ? ctx.ponto : null, tp = P ? P.trechos.find((x) => x.i === t.i) || null : null;
  const modo = modoDe(ctx && ctx.modo);
  let meio = '';
  if (tp) {
    const R = t.ok && t.freada ? papeis(t, feitaPedida) : null, feitaV = R && R.feita ? R.feita.volta : null;
    meio = '<div class="cif-meio" data-ci="pisada" data-ci-vendo="' + (modo.cinco ? 'cinco' : '') + (modo.cinco && modo.ultimas ? '+' : '') + (modo.ultimas ? 'ultimas' : '') + '">' +
      caixaOndeFreou(tp, P.igualS, feitaV, modo) + caixaCompromisso(tp, feitaV, modo) + faixaPassagens(tp, feitaV, R ? R.comps.map((p) => p.volta) : [], modo) + '</div>';
  }
  return '<div class="pix-grade" data-pix="curva-inteira" data-ci-colunas="' + (tp ? 3 : 2) + '" style="grid-template-columns:' + (tp ? 'minmax(0,1.6fr) minmax(430px,1.15fr) minmax(370px,1fr)' : 'minmax(0,1.45fr) minmax(0,1fr)') + '">' + ESTILO +
    (t.ok ? caixaFreada(t, feitaPedida) : '<div class="cif" data-ci="freada" data-ci-feita-volta=""><div class="cif-topo"><span class="cif-tit">Formato da freada<b>' + esc(t.nome) + '</b></span></div>' + semT + '</div>') +
    meio +
    '<div class="cif-dir">' +
      '<div class="cif cif-b" data-ci="vaza"><div class="cif-topo"><span class="cif-tit">Onde o tempo vaza</span><span class="cif-nota">as últimas passagens contra a melhor de cada curva</span></div>' +
        resumo(C, i) + '</div>' +
      painelRolagem(C.rolagem, t.i, C.trechos) +
    '</div></div>';
}

// ── TROCA DE QUADROS ENTRE PONTO IDEAL E FRENAGEM (Flávio 11/11/2026 ~23h: «No ponto ideal, você vai deixar os gráficos de
// curva rápida, saída forte, onde freou, quanto custou e vai trazer lá da função frenagem os quadros ponto versus saída e ponto
// versus tempo no trecho [...] na tela de frenagem você vai colocar [...] o formato da freada, completo como está lá, o
// componente da rolagem, embaixo dele ali, a volta [...] troca de pedal, atenção, perda, última volta, as passagens [...] na
// tela de frenagem continua o play para o formato de freada»). As peças são as MESMAS de antes (nenhum desenho novo de conta);
// muda só onde cada uma mora:
//   PONTO IDEAL = em cima ONDE FREOU × QUANTO CUSTOU | CURVA RÁPIDA × SAÍDA FORTE; embaixo, de ponta a ponta, os 2 gráficos de
//     ponto da Frenagem (ponto × saída, ponto × tempo no trecho — o desenho é da TV: ctx.pontosHtml); à direita «Onde o tempo
//     vaza» (ele não citou; ficou, porque nada sai da tela sem ordem). Os botões «5 melhores»/«5 últimas» valem para os 4.
//   FRENAGEM = FORMATO DA FREADA (inteiro, com FORMA | TEMPO, MELHOR × FEITA, os números e o ideal teórico; o PLAY vai no topo
//     dela), ROLAGEM · onde focar com as voltas da curva embaixo, e as PASSAGENS (htmlFrenagemPecas devolve as 3 peças; a TV
//     arruma). A FEITA do formato é a VOLTA ANALISADA da Frenagem (ctx.feita).
const ESTILO_TROCA = '<style data-ci="estilo-troca">' +
  ".cif-pi{grid-template-columns:minmax(0,1fr) minmax(360px,.4fr)!important}" +
  ".cif-pi-esq{min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:12px}" +
  ".cif-pi-cima{min-width:0;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}" +
  ".cif-pi-dir{grid-template-rows:minmax(0,1fr)}.cif-pi-dir>[data-ci='vaza']{overflow:hidden}" +
  ".cif.cif-pontos{padding:9px 16px 8px}.cif-pontos .frx-pontos{gap:2px}.cif-pontos .frx-dois{gap:18px}" +
  '</style>';

/** a FEITA da curva i (a comparada pedida, senão a mais recente) — null sem freada medida */
export function feitaDaCurva(C, i, pedida) {
  const t = C && C.ok && C.trechos ? C.trechos[Math.max(0, Math.min(C.trechos.length - 1, i || 0))] : null;
  const R = t && t.ok && t.freada ? papeis(t, pedida != null ? pedida : null) : null;
  return R && R.feita ? R.feita.volta : null;
}
/** as voltas que os 4 gráficos do Ponto ideal mostram com nome (os botões «5 melhores»/«5 últimas» + a feita) */
export function voltasNaTela(tp, feitaV, modo) { return tp ? voltasDaPisada(tp, feitaV, modo).ordem : []; }

/**
 * PONTO IDEAL depois da troca (11/11 ~23h).
 * @param {object} C    pacote da Curva inteira
 * @param {number} iSel curva escolhida
 * @param {object} ctx  { ponto: pacote do Ponto ideal, modo?: { cinco, ultimas }, pontosHtml?: os 2 gráficos de ponto da curva
 *                        (desenho da TV), feita?: volta (sem ela: a comparada mais recente) }
 */
export function htmlPontoIdealGrade(C, iSel, ctx) {
  if (!C || !C.ok) return htmlCurvaInteira(C, iSel, ctx);
  const i = Math.max(0, Math.min(C.trechos.length - 1, iSel || 0)), t = C.trechos[i];
  const P = ctx && ctx.ponto && Array.isArray(ctx.ponto.trechos) ? ctx.ponto : null, tp = P ? P.trechos.find((x) => x.i === t.i) || null : null;
  const modo = modoDe(ctx && ctx.modo);
  const R = t.ok && t.freada ? papeis(t, ctx && ctx.feita != null ? ctx.feita : null) : null, feitaV = R && R.feita ? R.feita.volta : null;
  const cima = tp
    ? '<div class="cif-pi-cima" data-ci="pisada" data-ci-vendo="' + (modo.cinco ? 'cinco' : '') + (modo.cinco && modo.ultimas ? '+' : '') + (modo.ultimas ? 'ultimas' : '') + '">' +
      caixaOndeFreou(tp, P.igualS, feitaV, modo) + caixaCompromisso(tp, feitaV, modo) + '</div>'
    : '<div class="cif cif-b" data-ci="pisada-vazia"><div class="cif-pe" style="padding:14px 0;font-size:13px">' + esc(curto(t.nome)) + ': sem passagem medida para os gráficos de ponto.</div></div>';
  const pontos = '<div class="cif cif-b cif-pontos" data-ci="pontos">' + ((ctx && ctx.pontosHtml) || '<div class="cif-pe" style="padding:8px 0;font-size:13px">Sem os pontos de frenagem desta curva.</div>') + '</div>';
  return '<div class="pix-grade cif-pi" data-pix="ponto-grade">' + ESTILO + ESTILO_TROCA +
    '<div class="cif-pi-esq">' + cima + pontos + '</div>' +
    '<div class="cif-dir cif-pi-dir"><div class="cif cif-b" data-ci="vaza"><div class="cif-topo"><span class="cif-tit">Onde o tempo vaza</span><span class="cif-nota">as últimas passagens contra a melhor de cada curva</span></div>' +
      resumo(C, i) + '</div></div></div>';
}

/**
 * FRENAGEM depois da troca (11/11 ~23h): as 3 peças que vieram do Ponto ideal, para a TV arrumar na grade dela.
 * @param {object} C     pacote da Curva inteira (o MESMO da sessão da Frenagem)
 * @param {number} i     índice em C.trechos da curva escolhida na Frenagem (o mesmo trecho: casa pelo `i`)
 * @param {object} ctx   { ponto, modo?, feita?: a volta analisada }
 * @returns {{ estilo, freada, rolagem, passagens }} — HTML de cada peça ('' quando falta o pacote)
 */
export function htmlFrenagemPecas(C, i, ctx) {
  const vazio = { estilo: ESTILO + ESTILO_TROCA, freada: '', rolagem: '', passagens: '' };
  if (!C || !C.ok || !C.trechos.length) return vazio;
  const t = C.trechos[Math.max(0, Math.min(C.trechos.length - 1, i || 0))];
  const feitaPedida = ctx && ctx.feita != null ? ctx.feita : feitaEscolhida;
  const P = ctx && ctx.ponto && Array.isArray(ctx.ponto.trechos) ? ctx.ponto : null, tp = P ? P.trechos.find((x) => x.i === t.i) || null : null;
  const modo = modoDe(ctx && ctx.modo);
  const R = t.ok && t.freada ? papeis(t, feitaPedida) : null, feitaV = R && R.feita ? R.feita.volta : null;
  const semT = '<div class="cif-pe" style="padding:14px 0;font-size:13px">' + esc(curto(t.nome)) + ': ' + esc(t.motivo || 'sem passagem para comparar') + '.</div>';
  return {
    estilo: vazio.estilo,
    freada: t.ok ? caixaFreada(t, feitaPedida) : '<div class="cif" data-ci="freada" data-ci-feita-volta=""><div class="cif-topo"><span class="cif-tit">Formato da freada<b>' + esc(t.nome) + '</b></span></div>' + semT + '</div>',
    rolagem: painelRolagem(C.rolagem, t.i, C.trechos, ctx && ctx.feita != null ? ctx.feita : null),
    passagens: tp ? faixaPassagens(tp, feitaV, R ? R.comps.map((p) => p.volta) : [], modo, true) : semPisada('tab', '<span class="cif-tit">Passagens</span>', 'Sem passagem medida nesta curva.'),
  };
}

export default { htmlCurvaInteira, htmlPontoIdealGrade, htmlFrenagemPecas, voltasNaTela, botoesDasVoltas, alternarModo, MODO_PADRAO, vistaDaFreada, VISTAS };
