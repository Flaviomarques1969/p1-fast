// ============================================================================
// VISÃO «EQUIPAMENTOS» DA TV — o Celta em 3D com o status de cada equipamento instalado (Flávio, 21/11/2026).
// 22/11 (Flávio: «passa a chamar de telemetria e deixa o carro girando. força g sempre ativada»): na tela ela se chama
// «Telemetria» (id 'equipamentos' e tecla 6 ficam), «Girar» começa LIGADO e «Força G» é camada FIXA (sempre ligada, sem botão).
// Esta peça SÓ DESENHA: o status de cada equipamento sai pronto de web/command-box/cerebro/cerebro-tv-equipamentos.js
// (pacoteEquipamentos), montado pela camada VISÕES DA TV do mockup sobre o dado que chegou de verdade. Nenhuma conta aqui.
//  - Carro: web/command-box/celta-3d.js (desenho por código, medidas do Celta, pintura da foto do carro).
//  - Biblioteca 3D: Three.js r128 dentro do projeto (vendor/three), carregada só quando a visão abre.
//  - Botões: visões da câmera (3D, Frente, Lado, Traseira, Cima, Cabine, Motor) e camadas (Rótulos, Dados, Girar);
//    Força G não tem botão (fixa: sempre ligada).
//    Clique no ponto do carro ou na lista = a câmera voa até o equipamento e abre o cartão dele.
//  - Carro SEMPRE em raio-X (Flávio 21/11: «não coloque o desenho sem raio-x [...] vamos usar somente com o raio x»):
//    a lataria é só contorno (RAIOX em celta-3d.js) e o lugar de cada sensor é um alvo na tela, ligado à placa por uma linha.
//  - PLACAS AUTOMÁTICAS (Flávio 22/11: «organizar as placas para em qualquer visão elas não atrapalharem»): a cada quadro
//    web/command-box/placas-equipamentos.js põe cada placa FORA do carro, no lado mais perto do sensor, sem encostar uma na
//    outra nem cobrir barra, cartão ou força G — a MESMA conta do app da Apple TV. Placa não se arrasta mais (a placa presa
//    num ponto do espaço caía em cima do carro nas outras visões).
//  - CLIQUE NA PLACA (22/11: «quando clicar na placa, ativa, deixa mais forte a linha e a bolinha onde está»): escolhe o
//    equipamento sem mexer a câmera; a linha engrossa, o alvo cresce com um anel pulsando e os outros esmaecem. Na lista da
//    direita o clique continua levando a câmera até ele.
//  - ALVO SEMPRE NA COR DO STATUS (Flávio 22/11 20h4x: «a bolinha que marca onde é que está o [sensor], você deixa ela nas
//    cores do status dela [...] se ela está funcionando, se ela está conectada, se ela está desconectada»): anel, miolo, pulso
//    e a mira 3D do escolhido saem de CORES/.est-* (transmitindo verde, sem sinal laranja, aguardando e sem leitura cinza) —
//    nunca dourado, nem escolhido nem arrastando no Ajustar. O escolhido se destaca pelo tamanho, anel mais grosso e pulso.
//  - AJUSTAR (Flávio 21/11: «[...] onde será o ponto do sensor no carro»): arrastar o ALVO do sensor. Ele cai na peça de
//    dentro do carro que está sob o dedo (motor, painel, gaiola, roda…), nunca na lataria; sem peça, fica na mesma
//    profundidade (22/11: o alvo solto na lataria ia para o teto nas outras visões). Fonte única =
//    web/command-box/layout-equipamentos.json (o app da Apple TV leva o MESMO arquivo); o servidor de desenvolvimento grava
//    nele (POST /api/layout-equipamentos); o navegador guarda uma cópia e vale a mais NOVA (campo em).
//  - Movimento ao vivo SÓ com dado: rodas giram com a velocidade do GPS; carroceria inclina e o ponto da força G anda
//    no chão com o acelerômetro do RaceBox. Sem dado = parado.
// ============================================================================
import { criarCelta, MEDIDAS as CELTA } from './celta-3d.js';
import { kmhParaMs } from '../cockpit/velocidade.js';
import { arrumarPlacas } from './placas-equipamentos.js';

export const CORES = Object.freeze({ ok: 0x6bcf6b, parado: 0xffb347, aguardando: 0x9aa3ad, fora: 0x565c66 });   // também do app da Apple TV
const CSS_COR = { ok: '#6BCF6B', parado: '#FFB347', aguardando: 'rgba(245,240,224,.62)', fora: 'rgba(245,240,224,.30)' };
export const NOME_ESTADO = Object.freeze({ ok: 'transmitindo', parado: 'sem sinal', aguardando: 'aguardando dado', fora: 'sem leitura no sistema' });
const celtaRaio = CELTA.rodaR;   // raio da roda (m): a roda gira velocidade ÷ raio
const G_RAIO = 2.4;            // metros no chão por 1 G (o círculo de 1 G passa por fora do carro)
const CENTRO = [0.05, 0.62, 0];
const NO_CANAL = [0.1, 2.0, 0];   // nó «canal ao vivo» acima do carro: para onde o dado sobe
// ângulo da câmera (21/11): 30° na vertical enquanto o palco é largo; num palco mais estreito que ASPECTO_REF (a TV 16:9
// deixa o palco ≈ 1,5–1,65) o ângulo abre para manter a LARGURA vista, senão o carro passa por baixo das colunas de rótulos.
const FOV = 30;
const ASPECTO_REF = 2.3;
/** Ângulo vertical (graus) da câmera para um palco de largura ÷ altura = `aspecto`. */
export function anguloCamera(aspecto, fov = FOV, ref = ASPECTO_REF) {
  if (!(aspecto > 0) || aspecto >= ref) return fov;
  return (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (ref / aspecto)) * 180) / Math.PI;
}
/** Medidas do desenho que o app da Apple TV usa iguais (ios/p1fast-tv/tools/exportar-celta.mjs). */
export const DESENHO = Object.freeze({ gRaio: G_RAIO, centro: CENTRO, noCanal: NO_CANAL, fov: FOV, aspectoRef: ASPECTO_REF });

export const VISTAS = Object.freeze([
  Object.freeze({ id: '3d', nome: '3D', pos: [4.3, 2.05, -4.55], alvo: [0.05, 0.55, 0] }),
  Object.freeze({ id: 'frente', nome: 'Frente', pos: [6.2, 1.05, 0.001], alvo: [0, 0.6, 0] }),
  Object.freeze({ id: 'lado', nome: 'Lado', pos: [0.05, 1.0, -6.6], alvo: [0.05, 0.6, 0] }),
  Object.freeze({ id: 'traseira', nome: 'Traseira', pos: [-6.2, 1.25, 0.001], alvo: [0, 0.65, 0] }),
  Object.freeze({ id: 'cima', nome: 'Cima', pos: [0.06, 8.2, 0.001], alvo: [0.05, 0.4, 0] }),
  Object.freeze({ id: 'cabine', nome: 'Cabine', pos: [-1.55, 3.35, -3.45], alvo: [0.25, 0.62, -0.05] }),
  Object.freeze({ id: 'motor', nome: 'Motor', pos: [3.75, 2.75, 2.15], alvo: [1.15, 0.52, 0] }),
]);

// sem a camada Raio-X (21/11): o carro é SEMPRE raio-X
export const CAMADAS = Object.freeze([
  Object.freeze({ id: 'rotulos', nome: 'Rótulos', inicial: true }),
  Object.freeze({ id: 'dados', nome: 'Dados', inicial: true }),
  // fixa (22/11): sempre ligada e sem botão — a tela não oferece desligar (web e app leem esta MESMA lista)
  Object.freeze({ id: 'forcaG', nome: 'Força G', inicial: true, fixa: true }),
  // 22/11: o carro começa girando (o botão continua para parar quando quiser)
  Object.freeze({ id: 'girar', nome: 'Girar', inicial: true }),
]);

const ESTILO = `
.eq{display:flex;flex-direction:column;height:100%;gap:10px;font-family:'Helvetica Neue',sans-serif;color:var(--text-1,#F5F0E0);}
.eq-cab{display:flex;align-items:flex-end;gap:18px;padding-bottom:10px;border-bottom:1px solid var(--hairline,rgba(212,175,55,.18));}
.eq-cab .tit{display:flex;flex-direction:column;gap:4px;min-width:0;}
.eq-cab .tvv-sub{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.eq-cont{margin-left:auto;display:flex;gap:6px;flex:none;}
.eq-vaga{flex:none;align-self:center;min-height:26px;}
.eq-cont button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:7px;padding:5px 10px;border-radius:999px;
  border:1px solid rgba(245,240,224,.10);font:500 12px/1 'Helvetica Neue',sans-serif;color:var(--text-2,rgba(245,240,224,.62));}
.eq-cont button b{font:600 14px/1 'JetBrains Mono','SF Mono',Menlo,monospace;color:var(--text-1,#F5F0E0);}
.eq-cont button[aria-pressed=true]{border-color:var(--gold-2,#D4AF37);background:rgba(212,175,55,.12);}
.eq-cont button:hover{border-color:rgba(212,175,55,.45);}
.eq i.d{display:inline-block;width:9px;height:9px;border-radius:50%;flex:none;background:currentColor;}
.eq .est-ok{color:#6BCF6B;} .eq .est-parado{color:#FFB347;} .eq .est-aguardando{color:rgba(245,240,224,.62);}
.eq .est-fora{color:rgba(245,240,224,.32);}
.eq i.d.est-ok{box-shadow:0 0 0 3px rgba(107,207,107,.16),0 0 10px rgba(107,207,107,.55);}
.eq i.d.est-parado{box-shadow:0 0 0 3px rgba(255,179,71,.14);}
.eq i.d.est-fora{background:transparent;border:1.5px solid currentColor;width:6px;height:6px;}
.eq-corpo{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 368px;gap:16px;min-height:0;}
.eq-palco{position:relative;min-width:0;min-height:0;border-radius:14px;overflow:hidden;border:1px solid rgba(212,175,55,.14);
  background:radial-gradient(120% 90% at 50% 62%,#101826 0%,#070a11 48%,#02030A 100%);}
.eq-palco canvas{position:absolute;inset:0;display:block;outline:none;touch-action:none;cursor:grab;}
.eq-palco canvas:active{cursor:grabbing;}
.eq-barra{position:absolute;top:12px;display:flex;gap:4px;padding:4px;border-radius:10px;background:rgba(5,7,12,.72);
  border:1px solid rgba(245,240,224,.08);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:3;}
.eq-vistas{left:12px;} .eq-camadas{right:12px;}
.eq-barra button{all:unset;cursor:pointer;padding:6px 10px;border-radius:7px;font:500 12px/1 'Helvetica Neue',sans-serif;
  letter-spacing:.03em;color:var(--text-2,rgba(245,240,224,.62));}
.eq-barra button:hover{color:var(--text-1,#F5F0E0);background:rgba(245,240,224,.05);}
.eq-barra button[aria-pressed=true]{color:var(--gold-1,#F0DCA0);background:rgba(212,175,55,.16);box-shadow:inset 0 0 0 1px rgba(212,175,55,.45);}
.eq-rotulos{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2;}
.eq-rotulos svg{position:absolute;inset:0;width:100%;height:100%;}
.eq-rotulos line{stroke:rgba(245,240,224,.28);stroke-width:1;}
.eq-rot{position:absolute;left:0;top:0;display:flex;align-items:center;gap:7px;padding:4px 9px 4px 7px;border-radius:7px;white-space:nowrap;
  background:rgba(6,8,14,.84);border:1px solid rgba(245,240,224,.10);font:500 11.5px/1.15 'Helvetica Neue',sans-serif;
  pointer-events:auto;cursor:pointer;will-change:transform;}
.eq-rot span{display:flex;flex-direction:column;gap:1px;}
.eq-rot em{font-style:normal;font-size:9px;letter-spacing:.12em;text-transform:uppercase;}
.eq-rot b{font-weight:500;color:var(--text-1,#F5F0E0);}
.eq-rot.sel{border-color:var(--gold-2,#D4AF37);box-shadow:0 0 0 1px rgba(212,175,55,.35),0 6px 18px rgba(0,0,0,.45);}
.eq-rot.apagado{opacity:.28;}
.eq-card{position:absolute;left:12px;bottom:12px;width:372px;padding:14px 16px;border-radius:12px;z-index:3;
  background:rgba(5,7,12,.86);border:1px solid rgba(212,175,55,.28);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}
.eq-card[hidden]{display:none;}
.eq-card .c1{display:flex;align-items:center;gap:9px;}
.eq-card .c1 b{font-size:17px;font-weight:500;flex:1;min-width:0;}
.eq-card .c1 button{all:unset;cursor:pointer;color:var(--text-3,rgba(245,240,224,.38));font-size:12px;padding:2px 4px;}
.eq-pill{font:600 9.5px/1 'Helvetica Neue',sans-serif;letter-spacing:.14em;padding:5px 8px;border-radius:999px;border:1px solid currentColor;white-space:nowrap;}
.eq-card .onde{margin-top:6px;font-size:12.5px;color:var(--text-2,rgba(245,240,224,.62));}
.eq-vals{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:10px;}
.eq-vals div{padding:7px 8px;border-radius:8px;background:rgba(245,240,224,.04);display:flex;flex-direction:column;gap:3px;min-width:0;}
.eq-vals span{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--text-3,rgba(245,240,224,.38));}
.eq-vals b{font:400 17px/1 'JetBrains Mono','SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;}
.eq-vals b small{font-size:10px;color:var(--text-3,rgba(245,240,224,.38));margin-left:2px;}
.eq-card .cam{margin-top:10px;font-size:12px;color:var(--text-2,rgba(245,240,224,.62));line-height:1.45;}
.eq-card .cam span{display:block;font-size:9px;letter-spacing:.16em;color:var(--gold-3,#C9A961);margin-bottom:2px;}
.eq-card .det{margin-top:8px;font-size:12px;line-height:1.45;color:var(--text-2,rgba(245,240,224,.62));}
.eq-dica{position:absolute;left:14px;bottom:12px;font-size:11.5px;color:var(--text-3,rgba(245,240,224,.38));z-index:1;pointer-events:none;}
.eq-g{position:absolute;right:14px;bottom:12px;z-index:3;display:flex;gap:14px;align-items:baseline;padding:7px 12px;border-radius:10px;
  background:rgba(5,7,12,.72);border:1px solid rgba(245,240,224,.08);font:400 12px/1 'JetBrains Mono','SF Mono',Menlo,monospace;color:var(--text-2,rgba(245,240,224,.62));}
.eq-g[hidden]{display:none;}
.eq-g b{color:var(--text-1,#F5F0E0);font-weight:400;font-size:15px;}
.eq-g span{font:600 9px/1 'Helvetica Neue',sans-serif;letter-spacing:.16em;color:var(--gold-3,#C9A961);}
/* 22/11 (15º equipamento, o notebook): linha mais justa (vão 2, espaço interno 3) para os 15 caberem na lista sem rolar —
   com 14 e as linhas de antes, o último já ficava escondido embaixo */
.eq-lista{display:flex;flex-direction:column;gap:2px;min-height:0;overflow:hidden;}
.eq-lista .rot{font:600 9.5px/1 'Helvetica Neue',sans-serif;letter-spacing:.18em;color:var(--text-3,rgba(245,240,224,.38));text-transform:uppercase;margin:2px 0 6px;}
.eq-item{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:14px minmax(0,1fr) auto;align-items:center;gap:9px;
  padding:3px 10px;border-radius:9px;border:1px solid transparent;}
.eq-item:hover{background:rgba(245,240,224,.04);}
.eq-item.sel{background:rgba(212,175,55,.10);border-color:rgba(212,175,55,.45);}
.eq-item.apagado{opacity:.32;}
.eq-item .n{display:flex;flex-direction:column;gap:2px;min-width:0;}
.eq-item .n b{font-weight:500;font-size:13.5px;color:var(--text-1,#F5F0E0);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.eq-item .n em{font-style:normal;font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;}
.eq-item .v{font:400 14px/1 'JetBrains Mono','SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums;color:var(--text-1,#F5F0E0);white-space:nowrap;}
.eq-item .v small{font-size:10px;color:var(--text-3,rgba(245,240,224,.38));margin-left:2px;}
.eq-cab .tvv-sub.niv-atencao{color:#FFB347;} .eq-cab .tvv-sub.niv-bom{color:#6BCF6B;}
.eq-rotulos line{stroke-width:1.25;stroke-linecap:round;}
.eq-rotulos line.est-ok{stroke:rgba(107,207,107,.62);} .eq-rotulos line.est-parado{stroke:rgba(255,179,71,.70);}
.eq-rotulos line.est-aguardando{stroke:rgba(245,240,224,.42);} .eq-rotulos line.est-fora{stroke:rgba(245,240,224,.26);stroke-dasharray:3 4;}
.eq-rotulos line.apagado{opacity:.25;}
.eq-mk{color:rgba(245,240,224,.62);} .eq-mk.est-ok{color:#6BCF6B;} .eq-mk.est-parado{color:#FFB347;} .eq-mk.est-fora{color:rgba(245,240,224,.40);}
.eq-mk .h{fill:rgba(3,5,9,.62);} .eq-mk .a{fill:none;stroke:currentColor;stroke-width:2;} .eq-mk .n{fill:currentColor;}
.eq-mk.est-fora .n{fill:none;} .eq-mk.sel .a{stroke-width:2.4;} .eq-mk.apagado{opacity:.25;}
.eq-mk.aj .h{stroke:currentColor;stroke-opacity:.55;stroke-width:1;stroke-dasharray:2 3;}
.eq-mk.arr .a{stroke-width:2.8;}
.eq-rot.est-fora{opacity:.62;} .eq-rot.est-parado{border-color:rgba(255,179,71,.55);}
.eq-rot:hover{border-color:rgba(212,175,55,.55);}
/* escolhido (22/11): linha grossa e cheia com brilho dourado, alvo maior com anel pulsando NA COR DO STATUS (22/11 20h4x:
   a bolinha nunca fica dourada); os outros esmaecem */
.eq-rotulos line.sel{stroke-width:2.8;stroke-dasharray:none;filter:drop-shadow(0 0 3px rgba(212,175,55,.85));}
.eq-rotulos line.sel.est-ok{stroke:#6BCF6B;} .eq-rotulos line.sel.est-parado{stroke:#FFB347;}
.eq-rotulos line.sel.est-aguardando{stroke:rgba(245,240,224,.92);} .eq-rotulos line.sel.est-fora{stroke:rgba(245,240,224,.72);}
.eq-rotulos line.esm{opacity:.22;}
.eq-mk .p{fill:none;stroke:currentColor;stroke-width:1.6;opacity:0;transform-box:fill-box;transform-origin:center;}
.eq-mk.sel .h{fill:rgba(3,5,9,.78);}
.eq-mk.sel .p{animation:eqPulso 1.5s ease-out infinite;}
@keyframes eqPulso{0%{opacity:.95;transform:scale(1);}100%{opacity:0;transform:scale(2.3);}}
.eq-mk.esm{opacity:.35;}
.eq-rot.sel{z-index:2;background:rgba(10,12,18,.94);}
.eq-rot.esm{opacity:.5;}
.eq-palco.ajustando canvas{cursor:crosshair;}
.eq-barra .sep{width:1px;align-self:stretch;margin:3px 3px;background:rgba(245,240,224,.12);}
.eq-barra button[data-eq-ajustar][aria-pressed=true]{color:#02030A;background:#D4AF37;box-shadow:none;}
.eq-ajuste{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:4;display:flex;align-items:center;gap:10px;
  padding:9px 12px 9px 14px;border-radius:12px;background:rgba(5,7,12,.90);border:1px solid rgba(212,175,55,.45);
  font:500 12px/1.35 'Helvetica Neue',sans-serif;color:var(--text-2,rgba(245,240,224,.62));width:max-content;max-width:calc(100% - 24px);}
.eq-ajuste[hidden]{display:none;}
.eq-ajuste b{color:var(--gold-1,#F0DCA0);font-weight:600;letter-spacing:.12em;font-size:10px;}
.eq-ajuste .txt{display:flex;flex-direction:column;gap:2px;min-width:0;flex:0 1 auto;}
.eq-ajuste .txt span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.eq-ajuste .st{font-size:11px;color:var(--text-3,rgba(245,240,224,.38));}
.eq-ajuste button{all:unset;cursor:pointer;white-space:nowrap;padding:6px 10px;border-radius:8px;border:1px solid rgba(245,240,224,.14);
  font:500 12px/1 'Helvetica Neue',sans-serif;color:var(--text-1,#F5F0E0);}
.eq-ajuste button:hover{border-color:rgba(212,175,55,.55);}
.eq-ajuste button[data-eq-aj=pronto]{background:#D4AF37;color:#02030A;border-color:#D4AF37;font-weight:600;}
/* 22/11 MOSTRADOR do cartão (Flávio: «que faça sentido para o ser humano»): o desenho e a frase vêm prontos do cérebro
   (pacote.itens[].mostrador, do cérebro dos equipamentos); aqui só se desenha. Traço fino, um acento (ouro), cor só de estado. */
.eq-most{margin-top:10px;}
.eq-most .fr{font-size:13.5px;line-height:1.4;color:var(--text-1,#F5F0E0);margin-top:8px;}
.eq-most.morto .fr{color:var(--text-2,rgba(245,240,224,.62));}
.eq-most .pc{margin-top:4px;font-size:11px;color:var(--gold-3,#C9A961);letter-spacing:.02em;}
.eq-most svg{display:block;overflow:visible;}
.eq-most svg text{font-family:'Helvetica Neue',sans-serif;}
.eq-most .lin{display:flex;align-items:center;gap:14px;}
.eq-most .nums{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1;}
.eq-most .nums div{display:flex;justify-content:space-between;align-items:baseline;gap:8px;}
.eq-most .nums div.grande,.eq-most .nums div.rotg{display:block;}
.eq-most .nums span{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--text-3,rgba(245,240,224,.38));}
.eq-most .nums b{font:300 17px/1 'JetBrains Mono','SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;}
.eq-most .nums b small{font-size:10px;color:var(--text-3,rgba(245,240,224,.38));margin-left:2px;}
.eq-most .grande{font:200 34px/1 'JetBrains Mono','SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums;white-space:nowrap;}
.eq-most .grande small{font:400 12px/1 'Helvetica Neue',sans-serif;color:var(--text-3,rgba(245,240,224,.38));margin-left:4px;}
.eq-most .rotg{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--text-3,rgba(245,240,224,.38));margin-bottom:6px;}
.eq-bar{display:grid;grid-template-columns:78px minmax(0,1fr) 74px;align-items:center;gap:10px;margin-top:6px;}
.eq-bar .r{display:flex;flex-direction:column;gap:1px;font-size:11.5px;color:var(--text-2,rgba(245,240,224,.62));}
.eq-bar .r em{font-style:normal;font-size:9px;color:var(--text-3,rgba(245,240,224,.38));letter-spacing:.04em;}
.eq-bar .t{height:6px;border-radius:3px;background:rgba(245,240,224,.07);position:relative;overflow:hidden;}
.eq-bar .t i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:#D4AF37;}
.eq-most.morto .eq-bar .t i{background:rgba(245,240,224,.35);}
.eq-bar b{font:300 15px/1 'JetBrains Mono','SF Mono',Menlo,monospace;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;}
.eq-bar b small{font-size:10px;color:var(--text-3,rgba(245,240,224,.38));margin-left:2px;}
.eq-fonte{display:grid;grid-template-columns:14px minmax(0,1fr) auto;align-items:center;gap:9px;margin-top:6px;font-size:12.5px;}
.eq-fonte em{font-style:normal;font-size:11px;}
.eq-sl{display:flex;align-items:center;gap:14px;}
`;

function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function numBR(v, casas) {
  if (typeof v !== 'number' || !isFinite(v)) return '—';
  const f = Math.pow(10, casas || 0), a = Math.round(v * f) / f;
  return (a < 0 ? '−' : '') + Math.abs(a).toFixed(casas || 0).replace('.', ',');
}
function valorTxt(v) { return v.valor == null ? '—' : numMil(v.valor, v.casas) + (v.unidade ? '<small>' + esc(v.unidade) + '</small>' : ''); }

function numMil(v, casas) { const t = numBR(v, casas); return t.replace(/^(−?)(\d+)/, (m, s, i) => s + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.')); }
const OURO = '#D4AF37', TRACO = 'rgba(245,240,224,.16)', TRACO2 = 'rgba(245,240,224,.30)', APAGADO = 'rgba(245,240,224,.38)';
const f1 = (n) => Math.round(n * 10) / 10;

/** MOSTRADOR (22/11): HTML do desenho que o cérebro mandou (it.mostrador). Função pura (catraca:
 *  tests/node-smoke-tv-equipamentos.mjs). O app da Apple TV desenha o MESMO em TelaEquipamentos.swift (MostradorEquipamento). */
export function htmlMostrador(m) {
  if (!m || !m.tipo) return '';
  const cor = m.vivo ? OURO : APAGADO;
  const fr = m.frase ? '<div class="fr">' + esc(m.frase) + '</div>' : '';
  const caixa = (corpo, extra = '') => '<div class="eq-most' + (m.vivo ? '' : ' morto') + '" data-eq-most="' + esc(m.tipo) + '">' + corpo + fr + extra + '</div>';
  if (m.tipo === 'forcaG') {
    const g = m.g, R = 58, c = 66, raio = (g && g.raio) || 1.5;
    let svg = '<svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true">';
    for (const q of [0.5, 1, 1.5]) if (q <= raio) svg += '<circle cx="' + c + '" cy="' + c + '" r="' + f1(R * q / raio) + '" fill="none" stroke="' + (q === 1 ? TRACO2 : TRACO) + '" stroke-width="1"/>';
    svg += '<line x1="' + (c - R) + '" y1="' + c + '" x2="' + (c + R) + '" y2="' + c + '" stroke="' + TRACO + '"/><line x1="' + c + '" y1="' + (c - R) + '" x2="' + c + '" y2="' + (c + R) + '" stroke="' + TRACO + '"/>';
    svg += '<text x="' + c + '" y="5" text-anchor="middle" font-size="8" letter-spacing="1" fill="#FF5A4E">FREIO</text>' +
      '<text x="' + c + '" y="132" text-anchor="middle" font-size="8" letter-spacing="1" fill="#38BCFF">ACEL</text>' +
      '<text x="1" y="' + (c + 3) + '" font-size="8" fill="' + APAGADO + '">E</text><text x="131" y="' + (c + 3) + '" text-anchor="end" font-size="8" fill="' + APAGADO + '">D</text>' +
      '<text x="' + (c + 3) + '" y="' + f1(c - R / 1.5 - 2) + '" font-size="7" fill="' + APAGADO + '">1 G</text>';
    if (g) {
      // convenção da TV (TelaGeral, painel p1fast-acel-freio-1935): frear sobe, acelerar desce; lateral + = direita
      let x = g.a / raio * R, y = g.l / raio * R; const d = Math.hypot(x, y); if (d > R) { x = x * R / d; y = y * R / d; }
      svg += '<line x1="' + c + '" y1="' + c + '" x2="' + f1(c + x) + '" y2="' + f1(c + y) + '" stroke="' + cor + '" stroke-opacity=".55" stroke-width="1.2"/>' +
        '<circle cx="' + f1(c + x) + '" cy="' + f1(c + y) + '" r="5.5" fill="' + (g.zeroOk ? cor : '#FFB347') + '" stroke="#fff" stroke-width=".8"/>';
    }
    svg += '</svg>';
    const n = (rot, v) => '<div><span>' + rot + '</span><b>' + (v == null ? '—' : numBR(v, 2) + '<small>G</small>') + '</b></div>';
    const nums = '<div class="nums">' + n('Frente/trás', g && g.l) + n('Lateral', g && g.a) + n('Total', g && g.total) + n('Vertical', g && g.v) + '</div>';
    return caixa('<div class="lin">' + svg + nums + '</div>', g && g.picos ? '<div class="pc">' + esc(g.picos) + '</div>' : '');
  }
  if (m.tipo === 'velocidade' || m.tipo === 'tacometro') {
    const p = m.ponteiro || {}, c = 66, cy = 64, R = 54, A0 = -120, A1 = 120;
    const pt = (fr, r) => { const a = (A0 + (A1 - A0) * fr) * Math.PI / 180; return [f1(c + r * Math.sin(a)), f1(cy - r * Math.cos(a))]; };
    const arco = (fa, fb, r) => { const [x0, y0] = pt(fa, r), [x1, y1] = pt(fb, r); return 'M' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 ' + ((fb - fa) * 240 > 180 ? 1 : 0) + ' 1 ' + x1 + ' ' + y1; };
    let svg = '<svg width="132" height="112" viewBox="0 0 132 112" aria-hidden="true"><path d="' + arco(0, 1, R) + '" fill="none" stroke="' + TRACO + '" stroke-width="5" stroke-linecap="round"/>';
    if (p.frac != null && p.frac > 0) svg += '<path d="' + arco(0, Math.max(0.004, p.frac), R) + '" fill="none" stroke="' + cor + '" stroke-width="5" stroke-linecap="round"/>';
    const passo = p.passo || (p.max - p.min) / 10, nT = Math.round((p.max - p.min) / passo), rpm = m.tipo === 'tacometro';
    for (let i = 0; i <= nT; i++) {
      const fr = i / nT, maior = rpm || i % 2 === 0, [xa, ya] = pt(fr, R - 9), [xb, yb] = pt(fr, R - (maior ? 15 : 12));
      svg += '<line x1="' + xa + '" y1="' + ya + '" x2="' + xb + '" y2="' + yb + '" stroke="' + TRACO2 + '" stroke-width="1"/>';
      if (maior) { const [xt, yt] = pt(fr, R - 24); svg += '<text x="' + xt + '" y="' + f1(yt + 3) + '" text-anchor="middle" font-size="8" fill="' + APAGADO + '">' + (rpm ? (p.min + i * passo) / 1000 : p.min + i * passo) + '</text>'; }
    }
    if (rpm) svg += '<text x="' + c + '" y="' + (cy + 22) + '" text-anchor="middle" font-size="7" fill="' + APAGADO + '">×1000</text>';
    if (p.frac != null) { const [xn, yn] = pt(p.frac, R - 6); svg += '<line x1="' + c + '" y1="' + cy + '" x2="' + xn + '" y2="' + yn + '" stroke="' + (m.vivo ? '#F5F0E0' : APAGADO) + '" stroke-width="1.6" stroke-linecap="round"/>'; }
    svg += '<circle cx="' + c + '" cy="' + cy + '" r="3" fill="' + cor + '"/></svg>';
    const num = '<div class="nums"><div class="rotg">' + esc(p.rot || '') + '</div><div class="grande">' + (p.valor == null ? '—' : numMil(p.valor, p.casas || 0)) + '<small>' + esc(p.unidade || '') + '</small></div></div>';
    return caixa('<div class="lin">' + svg + num + '</div>');
  }
  if (m.tipo === 'barras') {
    const bs = (m.barras || []).map((b) =>
      '<div class="eq-bar"><span class="r">' + esc(b.rot) + '<em>' + numBR(b.min, b.casas) + '–' + numBR(b.max, b.casas) + ' ' + esc(b.unidade) + '</em></span>' +
      '<span class="t">' + (b.frac != null ? '<i style="width:' + f1(b.frac * 100) + '%"></i>' : '') + '</span>' +
      '<b>' + (b.valor == null ? '—' : numBR(b.valor, b.casas) + (b.unidade ? '<small>' + esc(b.unidade) + '</small>' : '')) + '</b></div>').join('');
    return caixa('<div>' + bs + '</div>');
  }
  if (m.tipo === 'lambda') {
    const L = m.lambda || {}, W = 300, x0 = 20, xI = f1(x0 + W * (L.fracIdeal != null ? L.fracIdeal : 0.5));
    let svg = '<svg width="340" height="58" viewBox="0 0 340 58" aria-hidden="true">' +
      '<rect x="' + x0 + '" y="24" width="' + W + '" height="6" rx="3" fill="' + TRACO + '"/>' +
      '<line x1="' + xI + '" y1="16" x2="' + xI + '" y2="38" stroke="' + TRACO2 + '" stroke-width="1"/>' +
      '<text x="' + xI + '" y="50" text-anchor="middle" font-size="8.5" fill="' + APAGADO + '">1,00 ideal</text>' +
      '<text x="' + x0 + '" y="12" font-size="8.5" letter-spacing="1.2" fill="' + APAGADO + '">RICA</text>' +
      '<text x="' + (x0 + W) + '" y="12" text-anchor="end" font-size="8.5" letter-spacing="1.2" fill="' + APAGADO + '">POBRE</text>' +
      '<text x="' + x0 + '" y="50" font-size="8" fill="' + APAGADO + '">' + numBR(L.min, 1) + '</text>' +
      '<text x="' + (x0 + W) + '" y="50" text-anchor="end" font-size="8" fill="' + APAGADO + '">' + numBR(L.max, 1) + '</text>';
    if (L.frac != null) { const x = f1(x0 + W * L.frac); svg += '<path d="M' + x + ' 21 l-6 -9 h12 z" fill="' + cor + '"/><line x1="' + x + '" y1="22" x2="' + x + '" y2="32" stroke="' + cor + '" stroke-width="2"/>'; }
    svg += '</svg>';
    return caixa('<div class="lin"><div class="grande">' + (L.valor == null ? 'λ —' : 'λ ' + numBR(L.valor, 2)) + '</div></div>' + svg);
  }
  if (m.tipo === 'video') {
    const svg = '<svg width="44" height="30" viewBox="0 0 44 30" aria-hidden="true"><rect x="1" y="5" width="30" height="20" rx="4" fill="none" stroke="' + cor + '" stroke-width="1.4"/>' +
      '<path d="M31 12 l11 -6 v18 l-11 -6 z" fill="none" stroke="' + cor + '" stroke-width="1.4"/>' + (m.vivo ? '<circle cx="8" cy="11" r="2.4" fill="#E5484D"/>' : '') + '</svg>';
    return caixa('<div class="lin">' + svg + '<div class="rotg" style="margin:0">' + (m.vivo ? 'IMAGEM AO VIVO' : 'SEM IMAGEM') + '</div></div>');
  }
  if (m.tipo === 'fontes') {
    const fs = (m.fontes || []).map((f) => '<div class="eq-fonte"><i class="d est-' + esc(f.estado) + '"></i><span>' + esc(f.nome) + '</span><em class="est-' + esc(f.estado) + '">' + esc(f.texto) + '</em></div>').join('');
    return caixa('<div>' + fs + '</div>');
  }
  // semLeitura: o desenho VAZIO (sem ponteiro, nível ou marcha); o «sem leitura no sistema» já está no selo do cartão
  return caixa('<div class="eq-sl">' + desenhoVazio(m.desenho) + '</div>');
}

function desenhoVazio(d) {
  const T = 'stroke="rgba(245,240,224,.34)" stroke-width="1.2" fill="none"', TX = 'font-size="8" fill="rgba(245,240,224,.40)"';
  if (d === 'tanque') {
    return '<svg width="120" height="74" viewBox="0 0 120 74" aria-hidden="true"><path d="M14 62 A46 46 0 0 1 106 62" ' + T + ' stroke-dasharray="3 4"/>' +
      '<line x1="14" y1="62" x2="22" y2="62" ' + T + '/><line x1="98" y1="62" x2="106" y2="62" ' + T + '/><line x1="60" y1="16" x2="60" y2="24" ' + T + '/>' +
      '<text x="12" y="73" ' + TX + '>VAZIO</text><text x="108" y="73" text-anchor="end" ' + TX + '>CHEIO</text><text x="60" y="56" text-anchor="middle" font-size="16" fill="rgba(245,240,224,.40)">—</text>' +
      '<rect x="52" y="30" width="16" height="14" rx="2" ' + T + '/><line x1="68" y1="34" x2="72" y2="38" ' + T + '/></svg>';
  }
  if (d === 'volante') {
    return '<svg width="74" height="74" viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="31" ' + T + ' stroke-dasharray="3 4"/><circle cx="37" cy="37" r="8" ' + T + '/>' +
      '<line x1="6" y1="37" x2="29" y2="37" ' + T + '/><line x1="45" y1="37" x2="68" y2="37" ' + T + '/><line x1="37" y1="45" x2="37" y2="68" ' + T + '/>' +
      '<text x="37" y="25" text-anchor="middle" ' + TX + '>— °</text></svg>';
  }
  if (d === 'cambio') {
    const xs = [16, 44, 72], P = (x, y, t) => '<circle cx="' + x + '" cy="' + y + '" r="7" ' + T + ' stroke-dasharray="2 3"/><text x="' + x + '" y="' + (y + 3) + '" text-anchor="middle" ' + TX + '>' + t + '</text>';
    return '<svg width="100" height="74" viewBox="0 0 100 74" aria-hidden="true"><line x1="16" y1="37" x2="84" y2="37" ' + T + '/>' +
      xs.map((x) => '<line x1="' + x + '" y1="17" x2="' + x + '" y2="57" ' + T + '/>').join('') + '<line x1="84" y1="37" x2="84" y2="57" ' + T + '/>' +
      P(16, 10, '1') + P(16, 64, '2') + P(44, 10, '3') + P(44, 64, '4') + P(72, 10, '5') + P(84, 64, 'R') + '</svg>';
  }
  // pneus e suspensão: o carro visto de cima, um quadro por roda, sem número
  const pneu = d === 'pneus', rodas = [['DE', 14, 6], ['DD', 82, 6], ['TE', 14, 52], ['TD', 82, 52]];
  return '<svg width="120" height="78" viewBox="0 0 120 78" aria-hidden="true"><rect x="34" y="4" width="52" height="70" rx="14" ' + T + '/>' +
    rodas.map(([t, x, y]) => '<rect x="' + x + '" y="' + y + '" width="24" height="20" rx="4" ' + T + ' stroke-dasharray="3 3"/>' +
      '<text x="' + (x + 12) + '" y="' + (y + 13) + '" text-anchor="middle" ' + TX + '>—</text>' +
      '<text x="' + (x + 12) + '" y="' + (y < 30 ? y + 30 : y - 3) + '" text-anchor="middle" font-size="7" fill="rgba(245,240,224,.32)">' + t + '</text>').join('') +
    (pneu ? '' : '<path d="M60 18 v42" ' + T + ' stroke-dasharray="2 3"/>') + '</svg>';
}

/** Posições que ele ajustou (web/command-box/layout-equipamentos.json): { pontos: {id: [[x,y,z], …]}, placas: {id: [x,y,z]}, em }.
 *  Metros no espaço do carro. Fora do formato = null (a TV e o servidor de desenvolvimento usam ESTA régua). */
export function layoutValido(j) {
  const xyz = (v) => Array.isArray(v) && v.length === 3 && v.every((n) => Number.isFinite(n) && Math.abs(n) <= 6);
  const obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  if (!obj(j) || !obj(j.pontos) || !obj(j.placas)) return null;
  const ids = Object.keys(j.pontos).concat(Object.keys(j.placas));
  if (ids.length > 60 || !ids.every((k) => /^[a-z0-9]{1,30}$/.test(k))) return null;
  if (!Object.values(j.pontos).every((l) => Array.isArray(l) && l.length >= 1 && l.length <= 8 && l.every(xyz))) return null;
  if (!Object.values(j.placas).every(xyz)) return null;
  if (j.em != null && typeof j.em !== 'string') return null;
  return { pontos: j.pontos, placas: j.placas, em: j.em || null };
}
function layoutVazio() { return { pontos: {}, placas: {}, em: null }; }

/** Carrega o Three.js r128 do próprio projeto (uma vez por página). */
export function carregarThree(win) {
  if (win.THREE && win.THREE.OrbitControls) return Promise.resolve(win.THREE);
  if (win.__eqThree) return win.__eqThree;
  const doc = win.document;
  const script = (src) => new Promise((ok, falha) => {
    const s = doc.createElement('script'); s.src = src; s.async = false;
    s.onload = () => ok(); s.onerror = () => falha(new Error('não carregou ' + src)); doc.head.appendChild(s);
  });
  win.__eqThree = (win.THREE ? Promise.resolve() : script('/vendor/three/three.min.js'))
    .then(() => (win.THREE.OrbitControls ? null : script('/vendor/three/OrbitControls.js')))
    .then(() => win.THREE);
  return win.__eqThree;
}

function texturaBrilho(THREE, doc, tipo) {
  const cv = doc.createElement('canvas'); cv.width = cv.height = 128;
  const c = cv.getContext('2d');
  if (tipo === 'brilho') {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.75)'); g.addColorStop(0.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  } else if (tipo === 'ponto') {
    c.beginPath(); c.arc(64, 64, 40, 0, Math.PI * 2); c.fillStyle = '#ffffff'; c.fill();
    c.lineWidth = 12; c.strokeStyle = 'rgba(0,0,0,.55)'; c.stroke();
  } else if (tipo === 'anel') {
    c.beginPath(); c.arc(64, 64, 44, 0, Math.PI * 2); c.lineWidth = 14; c.strokeStyle = '#ffffff'; c.stroke();
  } else if (tipo === 'mira') {
    c.lineWidth = 6; c.strokeStyle = '#ffffff';
    c.beginPath(); c.arc(64, 64, 52, 0, Math.PI * 2); c.stroke();
    for (const a of [0, 1, 2, 3]) { const r = (a * Math.PI) / 2; c.beginPath(); c.moveTo(64 + Math.cos(r) * 40, 64 + Math.sin(r) * 40); c.lineTo(64 + Math.cos(r) * 62, 64 + Math.sin(r) * 62); c.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); return t;
}

function texturaChao(THREE, doc) {
  const cv = doc.createElement('canvas'); cv.width = cv.height = 1024;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(512, 512, 40, 512, 512, 512);
  g.addColorStop(0, 'rgba(26,34,48,0.95)'); g.addColorStop(0.55, 'rgba(12,17,26,0.85)'); g.addColorStop(1, 'rgba(2,3,10,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = 'rgba(212,175,55,0.07)'; c.lineWidth = 1.2;
  for (let i = 0; i <= 1024; i += 1024 / 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
  const m = c.createRadialGradient(512, 512, 200, 512, 512, 512);
  m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(2,3,10,1)');
  c.globalCompositeOperation = 'destination-out';
  const f = c.createRadialGradient(512, 512, 300, 512, 512, 512); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)');
  c.fillStyle = f; c.fillRect(0, 0, 1024, 1024);
  return new THREE.CanvasTexture(cv);
}

function texturaTexto(THREE, doc, texto, cor, largura) {
  const cv = doc.createElement('canvas'); cv.width = largura || 256; cv.height = 64;
  const c = cv.getContext('2d'); c.fillStyle = cor; c.font = '600 34px "Helvetica Neue", Helvetica, Arial, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, cv.width / 2, 34);
  return new THREE.CanvasTexture(cv);
}

function ambienteEstudio(THREE, ren) {
  const pm = new THREE.PMREMGenerator(ren);
  const sc = new THREE.Scene();
  const sala = new THREE.Mesh(new THREE.BoxGeometry(30, 14, 30), new THREE.MeshBasicMaterial({ color: 0x06080c, side: THREE.BackSide }));
  sala.position.y = 5; sc.add(sala);
  const luz = (w, h, x, y, z, rx, ry, k, cor) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor || 0xffffff).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); sc.add(m);
  };
  luz(12, 3.2, 0, 9, 0, Math.PI / 2, 0, 3.2);
  luz(6, 3, 9.5, 4, 0, 0, -Math.PI / 2, 1.7);
  luz(6, 3, -9.5, 4, 0, 0, Math.PI / 2, 1.2);
  luz(9, 1.6, 0, 3.2, 10, 0, Math.PI, 1.5);
  luz(9, 1.6, 0, 3.2, -10, 0, 0, 1.5);
  luz(3, 3, 6, 6, -7, 0, Math.PI / 5, 1.3, 0xffd58a);
  const env = pm.fromScene(sc, 0.035).texture;
  pm.dispose();
  return env;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Cria a visão. Devolve uma promessa de { mostrar(painel, pacote), parar(), estado() }.
 * mostrar() põe a visão dentro do painel da TV (se não estiver) e atualiza o status; o laço de desenho para sozinho
 * quando a visão sai da tela.
 */
export function criarVisaoEquipamentos({ win = globalThis.window } = {}) {
  return carregarThree(win).then((THREE) => montar(THREE, win));
}

function montar(THREE, win) {
  const doc = win.document;
  if (!doc.getElementById('eq-estilo')) {
    const st = doc.createElement('style'); st.id = 'eq-estilo'; st.textContent = ESTILO; doc.head.appendChild(st);
  }
  const est = { sel: null, filtro: null, vista: '3d', camadas: {}, pacote: null, ultimoLista: '', ultimoCard: '', ultimoCab: '', ajustar: false, arr: null };
  for (const c of CAMADAS) est.camadas[c.id] = c.fixa ? true : c.inicial;

  // ── esqueleto ──
  const raiz = doc.createElement('div'); raiz.className = 'eq'; raiz.setAttribute('data-eq-raiz', '');
  raiz.innerHTML =
    '<header class="eq-cab"><div class="tit"><div class="tvv-tit">Telemetria</div><div class="tvv-sub" data-eq-sub></div></div>' +
    '<div class="eq-cont" data-eq-cont></div><span class="eq-vaga" data-frx="selo-vaga"></span></header>' +
    '<div class="eq-corpo"><div class="eq-palco" data-eq-palco>' +
    '<div class="eq-barra eq-vistas" data-eq-vistas>' + VISTAS.map((v) => '<button type="button" data-eq-vista="' + v.id + '">' + esc(v.nome) + '</button>').join('') + '</div>' +
    '<div class="eq-barra eq-camadas" data-eq-camadas>' + CAMADAS.filter((c) => !c.fixa).map((c) => '<button type="button" data-eq-camada="' + c.id + '">' + esc(c.nome) + '</button>').join('') +
    '<span class="sep"></span><button type="button" data-eq-ajustar aria-pressed="false">Ajustar</button></div>' +
    '<div class="eq-rotulos" data-eq-rotulos><svg data-eq-linhas></svg></div>' +
    '<div class="eq-card" data-eq-card hidden></div>' +
    '<div class="eq-ajuste" data-eq-ajuste hidden><div class="txt"><span><b>AJUSTAR</b> &nbsp;arraste o alvo do sensor até a peça dele · arraste o fundo para girar</span>' +
    '<span class="st" data-eq-aj-st>As placas se arrumam sozinhas. O alvo que você soltar fica gravado e vale também no app da Apple TV.</span></div>' +
    '<button type="button" data-eq-aj="pontos">Pontos do desenho</button>' +
    '<button type="button" data-eq-aj="pronto">Pronto</button></div>' +
    '<div class="eq-dica" data-eq-dica>Arraste para girar · role para aproximar · clique num ponto para ver o equipamento</div>' +
    '<div class="eq-g" data-eq-g hidden></div>' +
    '</div><aside class="eq-lista" data-eq-lista></aside></div>';
  const $ = (s) => raiz.querySelector(s);
  const palco = $('[data-eq-palco]'), rotulosEl = $('[data-eq-rotulos]'), linhasSvg = $('[data-eq-linhas]');
  const card = $('[data-eq-card]'), lista = $('[data-eq-lista]'), cont = $('[data-eq-cont]'), sub = $('[data-eq-sub]'), gEl = $('[data-eq-g]'), dica = $('[data-eq-dica]');
  const ajusteEl = $('[data-eq-ajuste]'), ajusteSt = $('[data-eq-aj-st]');

  // ── cena ──
  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  ren.setClearColor(0x000000, 0);
  ren.outputEncoding = THREE.sRGBEncoding;
  ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  palco.insertBefore(ren.domElement, palco.firstChild);
  const cena = new THREE.Scene();
  cena.environment = ambienteEstudio(THREE, ren);
  const cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.02, 120);
  const ctl = new THREE.OrbitControls(cam, ren.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.minDistance = 0.35; ctl.maxDistance = 16;
  ctl.maxPolarAngle = Math.PI * 0.497; ctl.screenSpacePanning = true; ctl.autoRotateSpeed = 0.9; ctl.zoomSpeed = 0.8; ctl.rotateSpeed = 0.7;

  cena.add(new THREE.HemisphereLight(0xc6d8ff, 0x0a0c10, 0.42));
  const sol = new THREE.DirectionalLight(0xffffff, 2.0);
  sol.position.set(3.5, 7.5, 2.6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.radius = 4;
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  cena.add(sol);
  const contraOuro = new THREE.DirectionalLight(0xd4af37, 1.1); contraOuro.position.set(-5, 2.6, -4.5); cena.add(contraOuro);
  const contraAzul = new THREE.DirectionalLight(0x6fa8ff, 0.55); contraAzul.position.set(-3, 2, 5.5); cena.add(contraAzul);

  // chão decorativo + sombra
  const chao = new THREE.Mesh(new THREE.CircleGeometry(9, 96), new THREE.MeshBasicMaterial({ map: texturaChao(THREE, doc), transparent: true, depthWrite: false }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = -0.001; cena.add(chao);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.55 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.001; sombra.receiveShadow = true; cena.add(sombra);

  // carro
  const celta = criarCelta(THREE, { doc });
  cena.add(celta.grupo);
  celta.grupo.traverse((o) => { if (o.isMesh && o.material && o.material.envMapIntensity == null) o.material.envMapIntensity = 1; });

  // círculo da força G no chão (1 G = G_RAIO metros; ACEL à frente, FREIO atrás, como o círculo da TV)
  const gGrupo = new THREE.Group(); gGrupo.position.y = 0.006; cena.add(gGrupo);
  for (const [r, a] of [[0.5, 0.10], [1.0, 0.30], [1.5, 0.10]]) {
    const pts = []; for (let i = 0; i <= 128; i++) { const t = (i / 128) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r * G_RAIO, 0, Math.sin(t) * r * G_RAIO)); }
    gGrupo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xd4af37, transparent: true, opacity: a, depthWrite: false })));
  }
  for (const [txt, x, z, cor] of [['ACEL', 1.0 * G_RAIO + 0.35, 0, 'rgba(63,224,140,.85)'], ['FREIO', -1.0 * G_RAIO - 0.35, 0, 'rgba(255,90,78,.85)'], ['1 G', 0, 1.0 * G_RAIO + 0.3, 'rgba(212,175,55,.8)']]) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.2), new THREE.MeshBasicMaterial({ map: texturaTexto(THREE, doc, txt, cor), transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.rotation.z = x > 0.1 ? Math.PI / 2 : x < -0.1 ? -Math.PI / 2 : 0; s.position.set(x, 0, z); gGrupo.add(s);
  }
  const gPonto = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrilho(THREE, doc, 'brilho'), color: 0xff3b30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  gPonto.scale.set(0.55, 0.55, 1); gGrupo.add(gPonto);
  const gNucleo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  gGrupo.add(gNucleo);
  const RASTRO_N = 60, gRastroPos = new Float32Array(RASTRO_N * 3);
  const gRastroGeo = new THREE.BufferGeometry(); gRastroGeo.setAttribute('position', new THREE.BufferAttribute(gRastroPos, 3));
  const gRastro = new THREE.Line(gRastroGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
  gGrupo.add(gRastro);
  let gRastroN = 0;

  // nó «canal ao vivo» acima do carro: para onde o dado sobe
  const NO = new THREE.Vector3(...NO_CANAL);
  const noGrupo = new THREE.Group(); noGrupo.position.copy(NO); cena.add(noGrupo);
  const noNucleo = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), new THREE.MeshBasicMaterial({ color: 0xd4af37 }));
  noGrupo.add(noNucleo);
  const noBrilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBrilho(THREE, doc, 'brilho'), color: 0xd4af37, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  noBrilho.scale.set(0.6, 0.6, 1); noGrupo.add(noBrilho);
  // nome do nó, à direita dele (o dado de cada equipamento sobe por essas linhas até o canal)
  const noNome = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaTexto(THREE, doc, 'CANAL AO VIVO', 'rgba(212,175,55,.9)', 512), transparent: true, depthWrite: false }));
  noNome.center.set(-0.12, 0.5); noNome.scale.set(1.0, 0.125, 1); noGrupo.add(noNome);

  // ── posições ajustadas por ele (fonte única: web/command-box/layout-equipamentos.json) ──
  // pontos[id] = os pontos do sensor no carro, em metros no espaço do carro (x para a frente, y para cima, z para a direita),
  // então valem em qualquer câmera e no app da Apple TV. placas{} fica no formato, mas não vale mais (22/11: placas automáticas).
  const LAY_LS = 'p1fast.equipamentos.layout', LAY_API = '/api/layout-equipamentos';
  let lay = layoutVazio();
  try { const l = layoutValido(JSON.parse(win.localStorage.getItem(LAY_LS))); if (l) lay = l; } catch (e) { /* sem cópia */ }
  // endereço POR EXTENSO no fetch: o montador do p1box só leva ao ar o arquivo que acha assim
  if (win.fetch) win.fetch('/web/command-box/layout-equipamentos.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => {
    j = layoutValido(j);
    if (j && (!lay.em || (j.em && j.em > lay.em))) { lay = j; aplicarLayout(); }
  }).catch(() => {});
  let salvoTxt = '';
  function salvarLayout() {
    lay.em = new Date().toISOString(); lay.placas = {};
    try { win.localStorage.setItem(LAY_LS, JSON.stringify(lay)); } catch (e) { /* cheio */ }
    salvoTxt = 'Gravando…'; pintarAjuste();
    const ok = () => { salvoTxt = 'Gravado no arquivo das posições — o app da Apple TV leva na próxima instalação.'; pintarAjuste(); };
    const so = () => { salvoTxt = 'Gravado só neste navegador (aqui não há o servidor que grava o arquivo).'; pintarAjuste(); };
    if (!win.fetch) return so();
    win.fetch(LAY_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lay) }).then((r) => (r.ok ? ok() : so())).catch(so);
  }
  const r3 = (n) => Math.round(n * 1000) / 1000;
  function ptsDe(id) {
    const p = pontos[id], aj = lay.pontos[id];
    return aj && p && aj.length === p.base.length ? aj : p ? p.base : null;
  }
  function aplicarLayout() {
    for (const id of Object.keys(pontos)) {
      const p = pontos[id], q = ptsDe(id);
      q.forEach((v, k) => { p.pts[k].set(v[0], v[1], v[2]); p.marcas[k].brilho.position.copy(p.pts[k]); });
    }
    if (est.pacote) { refazerFluxo(est.pacote); ultimoFluxo = est.pacote.itens.map((i) => i.id + ':' + i.estado).join(','); }
  }

  // ── pontos de status: um brilho 3D (pulsa quando transmite) + um ALVO desenhado na tela (sempre nítido, 21/11:
  //    «está ruim de ver o local onde está o sensor»), ligado à placa por uma linha na cor do status ──
  const TX = { brilho: texturaBrilho(THREE, doc, 'brilho'), mira: texturaBrilho(THREE, doc, 'mira') };
  const pontos = {};      // id → { base, pts:[Vector3], marcas:[{brilho}], mk:[<g>], lns:[<line>], rot }
  const pontosGrupo = new THREE.Group(); celta.corpo.add(pontosGrupo);
  const fluxoGrupo = new THREE.Group(); celta.corpo.add(fluxoGrupo);
  const mira = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.mira, color: CORES.aguardando, transparent: true, depthTest: false, depthWrite: false }));
  mira.scale.set(0.2, 0.2, 1); mira.renderOrder = 30; mira.visible = false; pontosGrupo.add(mira);
  const NS = 'http://www.w3.org/2000/svg';
  const linhasG = doc.createElementNS(NS, 'g'), alvosG = doc.createElementNS(NS, 'g');
  linhasSvg.appendChild(linhasG); linhasSvg.appendChild(alvosG);

  function garantirPontos(pac) {
    for (const it of pac.itens) {
      if (pontos[it.id]) continue;
      const base = it.onde3d.map((q) => q.slice());
      const p = { base, pts: base.map((q) => new THREE.Vector3(q[0], q[1], q[2])), marcas: [], mk: [], lns: [], rot: null, fluxo: null };
      pontos[it.id] = p;
      const q = ptsDe(it.id);
      q.forEach((v, k) => p.pts[k].set(v[0], v[1], v[2]));
      for (const v of p.pts) {
        const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.brilho, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
        brilho.position.copy(v); brilho.renderOrder = 20;
        pontosGrupo.add(brilho);
        p.marcas.push({ brilho });
        const g = doc.createElementNS(NS, 'g'); g.setAttribute('class', 'eq-mk'); g.setAttribute('data-eq-mk', it.id);
        g.innerHTML = '<circle class="p" r="6.5"></circle><circle class="h" r="11"></circle><circle class="a" r="6.5"></circle><circle class="n" r="2.6"></circle>';
        alvosG.appendChild(g); p.mk.push(g);
        const ln = doc.createElementNS(NS, 'line'); linhasG.appendChild(ln); p.lns.push(ln);
      }
      const rot = doc.createElement('div'); rot.className = 'eq-rot'; rot.setAttribute('data-eq-item', it.id);
      rotulosEl.appendChild(rot);
      p.rot = rot; p.rotHtml = ''; p.rotCls = '';
    }
  }

  // fluxo de dados: sensor → (FT470, quando o dado passa pela FuelTech) → canal ao vivo
  const viaFuelTech = (id) => ['freio', 'acelerador', 'mistura', 'rpm', 'nano'].indexOf(id) >= 0;
  function caminhoDe(id) {
    const p = pontos[id], ft = pontos.ft470;
    if (!p) return null;
    const ini = p.pts[0].clone();
    const pts = [ini];
    if (viaFuelTech(id) && ft) { const m = ft.pts[0]; pts.push(new THREE.Vector3((ini.x + m.x) / 2, Math.max(ini.y, m.y) + 0.12, (ini.z + m.z) / 2), m.clone()); }
    const ult = pts[pts.length - 1];
    pts.push(new THREE.Vector3(ult.x * 0.6 + NO.x * 0.4, ult.y + 0.75, ult.z * 0.5), NO.clone());
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  }
  function refazerFluxo(pac) {
    while (fluxoGrupo.children.length) { const o = fluxoGrupo.children.pop(); if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }
    for (const it of pac.itens) {
      const p = pontos[it.id]; if (!p) continue;
      p.fluxo = null;
      if (it.estado === 'fora') continue;
      const curva = caminhoDe(it.id); if (!curva) continue;
      const geo = new THREE.BufferGeometry().setFromPoints(curva.getPoints(80));
      const ativo = it.estado === 'ok';
      const mat = it.estado === 'parado'
        ? new THREE.LineDashedMaterial({ color: CORES.parado, dashSize: 0.05, gapSize: 0.05, transparent: true, opacity: 0.55, depthWrite: false })
        : new THREE.LineBasicMaterial({ color: CORES[it.estado], transparent: true, opacity: ativo ? 0.38 : 0.10, depthWrite: false });
      const linha = new THREE.Line(geo, mat); if (it.estado === 'parado') linha.computeLineDistances();
      linha.renderOrder = 15; fluxoGrupo.add(linha);
      const gotas = [];
      if (ativo) for (let k = 0; k < 5; k++) {
        const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.brilho, color: CORES.ok, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
        g.scale.set(0.07, 0.07, 1); g.renderOrder = 16; fluxoGrupo.add(g); gotas.push({ s: g, f: k / 5 });
      }
      p.fluxo = { curva, gotas, corpo: true };
    }
  }

  // ── câmera: voo suave entre visões ──
  let voo = null;
  function voar(pos, alvo, ms) {
    voo = { de: cam.position.clone(), para: new THREE.Vector3(...pos), alvoDe: ctl.target.clone(), alvoPara: new THREE.Vector3(...alvo), t0: performance.now(), ms: ms || 950 };
  }
  function irVista(id, imediato) {
    const v = VISTAS.find((x) => x.id === id) || VISTAS[0];
    est.vista = v.id;
    ctl.maxPolarAngle = v.id === 'cima' ? Math.PI * 0.499 : Math.PI * 0.497;
    if (imediato) { cam.position.set(...v.pos); ctl.target.set(...v.alvo); ctl.update(); voo = null; }
    else voar(v.pos, v.alvo);
    pintarBotoes();
  }
  function focar(id) {
    const p = pontos[id]; if (!p) return;
    const alvo = p.pts.length > 1 ? p.pts.reduce((a, b) => a.clone().add(b), new THREE.Vector3()).multiplyScalar(1 / p.pts.length) : p.pts[0].clone();
    const dir = new THREE.Vector3(alvo.x - CENTRO[0], 0, alvo.z - CENTRO[2]);
    if (dir.length() < 0.25) dir.set(0.6, 0, -0.8);
    dir.normalize();
    const dist = p.pts.length > 1 ? 4.6 : 1.75;
    const pos = alvo.clone().add(dir.multiplyScalar(dist)).add(new THREE.Vector3(0, p.pts.length > 1 ? 2.2 : 0.9, 0));
    if (p.pts.length > 1) { alvo.y = 0.45; }
    voar([pos.x, pos.y, pos.z], [alvo.x, alvo.y, alvo.z], 1050);
    est.vista = null; pintarBotoes();
  }

  // ── interação ──
  function selecionar(id, voar = true) {
    est.sel = est.sel === id ? null : id;
    if (est.sel && voar) focar(est.sel);
    est.ultimoLista = ''; est.ultimoCard = null;
    pintarHtml();
  }
  raiz.addEventListener('click', (ev) => {
    const bv = ev.target.closest('[data-eq-vista]');
    if (bv) { ev.stopPropagation(); irVista(bv.getAttribute('data-eq-vista')); return; }
    const bc = ev.target.closest('[data-eq-camada]');
    if (bc) {
      ev.stopPropagation();
      const k = bc.getAttribute('data-eq-camada');
      if (!CAMADAS.some((c) => c.id === k && c.fixa)) est.camadas[k] = !est.camadas[k];
      pintarBotoes(); return;
    }
    if (ev.target.closest('[data-eq-ajustar]')) { ev.stopPropagation(); ajustar(!est.ajustar); return; }
    const ba = ev.target.closest('[data-eq-aj]');
    if (ba) {
      ev.stopPropagation();
      const k = ba.getAttribute('data-eq-aj');
      if (k === 'pronto') ajustar(false);
      else if (k === 'pontos') { lay.pontos = {}; aplicarLayout(); salvarLayout(); }
      return;
    }
    if (semClique) return;
    const bf = ev.target.closest('[data-eq-filtro]');
    if (bf) { ev.stopPropagation(); const f = bf.getAttribute('data-eq-filtro'); est.filtro = est.filtro === f ? null : f; est.ultimoLista = ''; est.ultimoCab = ''; pintarHtml(); return; }
    if (ev.target.closest('[data-eq-fechar]')) { ev.stopPropagation(); est.sel = null; est.ultimoLista = ''; est.ultimoCard = null; pintarHtml(); return; }
    const bi = ev.target.closest('[data-eq-item]');
    // placa no palco = destaca onde está (sem voo); item da lista = leva a câmera até ele
    if (bi) { ev.stopPropagation(); selecionar(bi.getAttribute('data-eq-item'), !bi.classList.contains('eq-rot')); }
  });
  // coordenadas do palco (a TV pode estar em escala: o palco tem clientWidth × clientHeight)
  function noPalco(ev) {
    const r = palco.getBoundingClientRect(), k = palco.clientWidth / Math.max(r.width, 1);
    return { x: (ev.clientX - r.left) * k, y: (ev.clientY - r.top) * k };
  }
  function alvoMaisPerto(m, raio) {
    let melhor = null, dMelhor = raio;
    for (const id of Object.keys(pontos)) pontos[id].pts.forEach((v, k) => {
      const s = telaDe(v); if (!s) return;
      const d = Math.hypot(s.x - m.x, s.y - m.y); if (d < dMelhor) { dMelhor = d; melhor = { id, k }; }
    });
    return melhor;
  }
  let apertou = null;
  ren.domElement.addEventListener('pointerdown', (ev) => { apertou = { x: ev.clientX, y: ev.clientY }; ctl.autoRotate = false; });
  ren.domElement.addEventListener('pointerup', (ev) => {
    if (!apertou) return;
    const mov = Math.hypot(ev.clientX - apertou.x, ev.clientY - apertou.y); apertou = null;
    if (mov > 5) { est.vista = null; pintarBotoes(); return; }
    if (est.ajustar) return;
    const a = alvoMaisPerto(noPalco(ev), 26);
    if (a) selecionar(a.id, false);
  });
  ctl.addEventListener('start', () => { voo = null; });

  // ── AJUSTAR: arrastar a placa (rótulo) e o alvo do sensor ──
  // O alvo cai na peça que está sob o dedo (motor, painel, banco, roda…); sem peça, na lataria; sem nada, fica na mesma
  // distância da câmera. A placa fica no plano de frente para a câmera que passa pelo sensor dela.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  // peças onde o alvo pode cair: as de DENTRO do carro e as rodas (nunca a lataria, o vidro nem as peças de fora)
  const pecasAlvo = [];
  for (const g of [celta.pecas.interior, celta.pecas.equipamentos, celta.pecas.motor, celta.pecas.suspensao, ...celta.rodas.map((r) => r.g)]) {
    if (g) g.traverse((o) => { if (o.isMesh) pecasAlvo.push(o); });
  }
  function raioDaTela(m) {
    ndc.set((m.x / palco.clientWidth) * 2 - 1, -((m.y / palco.clientHeight) * 2 - 1));
    ray.setFromCamera(ndc, cam);
    return ray;
  }
  function noPlanoDaCamera(m, pontoCarro) {
    const w = celta.corpo.localToWorld(pontoCarro.clone());
    const normal = cam.getWorldDirection(new THREE.Vector3());
    const plano = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, w);
    const hit = raioDaTela(m).ray.intersectPlane(plano, new THREE.Vector3());
    return hit ? celta.corpo.worldToLocal(hit) : null;
  }
  function pontoNoCarro(m, atual) {
    raioDaTela(m);
    const h = ray.intersectObjects(pecasAlvo, false)[0];
    return h ? celta.corpo.worldToLocal(h.point.clone()) : noPlanoDaCamera(m, atual);
  }
  function ajustar(liga) {
    est.ajustar = !!liga; est.arr = null;
    if (est.ajustar) { est.sel = null; est.ultimoLista = ''; est.ultimoCard = null; salvoTxt = ''; pintarHtml(); }
    palco.classList.toggle('ajustando', est.ajustar);
    pintarBotoes(); pintarAjuste();
  }
  function pintarAjuste() {
    ajusteEl.hidden = !est.ajustar;
    if (est.ajustar) {
      const t = salvoTxt || 'O que você soltar fica gravado e vale também no app da Apple TV.';
      ajusteEl.style.maxWidth = Math.max(320, palco.clientWidth - 24) + 'px';
      if (ajusteSt.textContent !== t) ajusteSt.textContent = t;
      dica.hidden = true;
    } else dica.hidden = !card.hidden;
  }
  let semClique = false;
  // captura no palco: chega ANTES do giro da câmera (OrbitControls), que fica parado enquanto se arrasta
  palco.addEventListener('pointerdown', (ev) => {
    if (!est.ajustar || ev.button !== 0) return;
    const m = noPalco(ev);
    if (ev.target !== ren.domElement) return;
    const a = alvoMaisPerto(m, 18); if (!a) return;
    est.arr = { tipo: 'ponto', id: a.id, k: a.k, x0: m.x, y0: m.y, moveu: false, ptr: ev.pointerId };
    ctl.enabled = false;
    ev.stopPropagation(); ev.preventDefault();
  }, true);
  win.addEventListener('pointermove', (ev) => {
    const a = est.arr; if (!a || ev.pointerId !== a.ptr) return;
    const m = noPalco(ev);
    if (!a.moveu && Math.hypot(m.x - a.x0, m.y - a.y0) < 4) return;
    a.moveu = true;
    const p = pontos[a.id], v = pontoNoCarro(m, p.pts[a.k]);
    if (v) { p.pts[a.k].copy(v); p.marcas[a.k].brilho.position.copy(v); }
    ev.preventDefault();
  });
  win.addEventListener('pointerup', (ev) => {
    const a = est.arr; if (!a || ev.pointerId !== a.ptr) return;
    ctl.enabled = true;
    if (!a.moveu) { est.arr = null; return; }
    semClique = true; win.setTimeout(() => { semClique = false; }, 0);   // o soltar não vira clique de escolher
    const p = pontos[a.id];
    lay.pontos[a.id] = p.pts.map((v) => [r3(v.x), r3(v.y), r3(v.z)]);
    if (est.pacote) refazerFluxo(est.pacote);
    est.arr = null;
    salvarLayout();
  });

  // ── projeção ──
  const tmp = new THREE.Vector3();
  function telaDe(v) {
    tmp.copy(v); celta.corpo.localToWorld(tmp); tmp.project(cam);
    if (tmp.z > 1 || tmp.z < -1) return null;
    return { x: (tmp.x + 1) / 2 * palco.clientWidth, y: (1 - tmp.y) / 2 * palco.clientHeight };
  }

  // ── HTML (lista, cartão, cabeçalho) ──
  function valorPrincipal(it) {
    const v = (it.valores || []).find((x) => x.valor != null);
    if (!v || it.estado === 'fora') return '';
    return valorTxt(v);
  }
  function pintarBotoes() {
    raiz.querySelectorAll('[data-eq-vista]').forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-eq-vista') === est.vista)));
    raiz.querySelectorAll('[data-eq-camada]').forEach((b) => b.setAttribute('aria-pressed', String(!!est.camadas[b.getAttribute('data-eq-camada')])));
    raiz.querySelector('[data-eq-ajustar]').setAttribute('aria-pressed', String(est.ajustar));
  }
  function pintarHtml() {
    const pac = est.pacote; if (!pac) return;
    const c = pac.contagem;
    const cab = ['ok', 'parado', 'aguardando', 'fora'].map((k) =>
      '<button type="button" data-eq-filtro="' + k + '" aria-pressed="' + (est.filtro === k) + '"><i class="d est-' + k + '"></i><b>' + c[k] + '</b>' + NOME_ESTADO[k] + '</button>').join('');
    if (cab !== est.ultimoCab) { cont.innerHTML = cab; est.ultimoCab = cab; }
    // a frase do que importa agora (casa única: o cérebro dos equipamentos) no lugar do subtítulo
    const rs = pac.resumo || { nivel: 'fraco', texto: '' };
    const s = rs.texto + (pac.replay ? ' · REPLAY: status da gravação que está tocando' : '');
    if (sub.textContent !== s) sub.textContent = s;
    const cls = 'tvv-sub niv-' + rs.nivel;
    if (sub.className !== cls) sub.className = cls;
    // a lista na ordem de atenção do cérebro (quem parou primeiro)
    const ordem = (pac.ordem || pac.itens.map((i) => i.id)).map((id) => pac.itens.find((i) => i.id === id)).filter(Boolean);
    const l = '<div class="rot">Status por equipamento</div>' + ordem.map((it) =>
      '<button type="button" class="eq-item' + (est.sel === it.id ? ' sel' : '') + (est.filtro && est.filtro !== it.estado ? ' apagado' : '') + '" data-eq-item="' + it.id + '">' +
      '<i class="d est-' + it.estado + '"></i><span class="n"><b>' + esc(it.nome) + '</b><em class="est-' + it.estado + '">' + esc(it.estadoTexto) + '</em></span>' +
      '<span class="v">' + valorPrincipal(it) + '</span></button>').join('');
    if (l !== est.ultimoLista) { lista.innerHTML = l; est.ultimoLista = l; }
    const it = est.sel ? pac.itens.find((x) => x.id === est.sel) : null;
    let h = '';
    if (it) {
      h = '<div class="c1"><i class="d est-' + it.estado + '"></i><b>' + esc(it.nome) + '</b><span class="eq-pill est-' + it.estado + '">' + esc(it.estadoTexto) + '</span>' +
        '<button type="button" data-eq-fechar aria-label="Fechar">fechar</button></div>' +
        '<div class="onde">' + esc(it.onde) + '</div>';
      // 22/11: o MOSTRADOR do cérebro (desenho + frase do que o dado quer dizer) no lugar dos números soltos
      if (it.mostrador) h += htmlMostrador(it.mostrador);
      else if (it.valores && it.valores.length && it.estado !== 'fora') {
        h += '<div class="eq-vals">' + it.valores.map((v) => '<div><span>' + esc(v.rot) + '</span><b>' + valorTxt(v) + '</b></div>').join('') + '</div>';
      }
      if (it.caminho) h += '<div class="cam"><span>CAMINHO DO DADO</span>' + esc(it.caminho) + '</div>';
      if (it.detalhe && !(it.mostrador && it.mostrador.explica)) h += '<div class="det">' + esc(it.detalhe) + '</div>';
    }
    if (h !== est.ultimoCard) { card.innerHTML = h; card.hidden = !h; dica.hidden = !!h || est.ajustar; est.ultimoCard = h; }
  }

  // ── placas (22/11): a conta é de web/command-box/placas-equipamentos.js — FORA do carro, no lado mais perto do sensor, sem
  // encostar uma na outra nem cobrir barra, cartão, dica, força G ou o nó do canal (a mesma conta do app da Apple TV). O carro
  // na tela = o retângulo do contorno dele (celta.contorno) projetado. A placa desliza até o lugar novo (sem salto). O ALVO de
  // cada sensor aparece sempre, ligado à placa por uma linha na cor do status; o escolhido fica forte e os outros esmaecem.
  const contorno = celta.contorno.map((q) => new THREE.Vector3(q[0], q[1], q[2]));
  const tmpC = new THREE.Vector3(), direitaCam = new THREE.Vector3();
  function carroNaTela(W, H) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const c of contorno) {
      tmpC.copy(c); celta.grupo.localToWorld(tmpC); tmpC.project(cam);
      if (tmpC.z > 1 || tmpC.z < -1) return { x0: 0, y0: 0, x1: W, y1: H };   // parte do carro atrás da câmera: ele enche a tela
      const x = (tmpC.x + 1) / 2 * W, y = (1 - tmpC.y) / 2 * H;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { x0, y0, x1, y1 };
  }
  // o nó «canal ao vivo» e o nome dele (à direita do nó, 1 m de largura no desenho)
  function canalNaTela(W, H) {
    tmpC.copy(NO).project(cam); if (tmpC.z > 1 || tmpC.z < -1) return null;
    const x = (tmpC.x + 1) / 2 * W, y = (1 - tmpC.y) / 2 * H;
    direitaCam.setFromMatrixColumn(cam.matrixWorld, 0).add(NO).project(cam);
    const px = Math.abs((direitaCam.x + 1) / 2 * W - x);
    return { x0: x - 0.12 * px - 8, y0: y - 0.1 * px - 8, x1: x + 1.15 * px, y1: y + 0.1 * px + 8 };
  }
  // o que já está no palco por cima do 3D (posição dentro do palco; a barra do Ajustar é centrada por translate(-50%))
  const retEl = (el, centrado) => (!el || el.hidden || !el.offsetWidth ? null
    : { x0: el.offsetLeft - (centrado ? el.offsetWidth / 2 : 0), y0: el.offsetTop, x1: el.offsetLeft - (centrado ? el.offsetWidth / 2 : 0) + el.offsetWidth, y1: el.offsetTop + el.offsetHeight });
  const barraVistas = $('[data-eq-vistas]'), barraCamadas = $('[data-eq-camadas]');
  const attr = (el, k, v) => { if (el.getAttribute(k) !== v) el.setAttribute(k, v); };
  function linha(ln, s, x2, y2, cls) {
    attr(ln, 'visibility', 'visible'); attr(ln, 'class', cls);
    attr(ln, 'x1', s.x.toFixed(1)); attr(ln, 'y1', s.y.toFixed(1)); attr(ln, 'x2', x2.toFixed(1)); attr(ln, 'y2', y2.toFixed(1));
  }
  function esconder(p) { p.rot.style.display = 'none'; p.posRot = null; p.lns.forEach((ln) => attr(ln, 'visibility', 'hidden')); }
  const desliza = {};
  let ladosAnt = {}, arranjo = null, selNoTopo = null;
  function pintarRotulos(dt) {
    const mostrar = est.camadas.rotulos, W = palco.clientWidth, H = palco.clientHeight, temSel = !!est.sel;
    const itens = [], porId = {};
    for (const id of Object.keys(pontos)) {
      const p = pontos[id], it = est.pacote && est.pacote.itens.find((x) => x.id === id);
      if (!it) continue;
      const apagado = !!(est.filtro && est.filtro !== it.estado), sel = id === est.sel, esm = temSel && !sel;
      // alvos (sempre, um por ponto do sensor); o do escolhido cresce, com anel dourado pulsando
      p.sTela = p.pts.map((v) => telaDe(v));
      p.mk.forEach((g, k) => {
        const s = p.sTela[k];
        if (!s || s.x < -20 || s.y < -20 || s.x > W + 20 || s.y > H + 20) { attr(g, 'visibility', 'hidden'); return; }
        attr(g, 'visibility', 'visible');
        attr(g, 'transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ')' + (sel ? ' scale(1.45)' : ''));
        const arr = est.arr && est.arr.id === id && est.arr.k === k;
        attr(g, 'class', 'eq-mk est-' + it.estado + (sel ? ' sel' : esm ? ' esm' : '') + (apagado ? ' apagado' : '') + (est.ajustar ? ' aj' : '') + (arr ? ' arr' : ''));
      });
      if (!(mostrar || sel || est.ajustar)) { esconder(p); continue; }
      const html = '<i class="d est-' + it.estado + '"></i><span><b>' + esc(it.curto) + '</b><em class="est-' + it.estado + '">' + esc(NOME_ESTADO[it.estado]) + '</em></span>';
      if (html !== p.rotHtml) { p.rot.innerHTML = html; p.rotHtml = html; }
      p.rot.style.display = '';
      const cls = 'eq-rot est-' + it.estado + (sel ? ' sel' : esm ? ' esm' : '') + (apagado ? ' apagado' : '');
      if (cls !== p.rotCls) { p.rot.className = cls; p.rotCls = cls; }
      const v = { p, w: p.rot.offsetWidth || 120, h: p.rot.offsetHeight || 30, cl: 'est-' + it.estado + (apagado ? ' apagado' : '') + (sel ? ' sel' : esm ? ' esm' : '') };
      porId[id] = v;
      itens.push({ id, alvos: p.sTela, w: v.w, h: v.h });
    }
    const evitar = [retEl(barraVistas), retEl(barraCamadas), retEl(card), retEl(dica), retEl(gEl), retEl(ajusteEl, true),
      canalNaTela(W, H)].filter(Boolean);
    const carro = carroNaTela(W, H);
    const r = arrumarPlacas({ W, H, carro, evitar, itens, anterior: ladosAnt });
    ladosAnt = r.lados; arranjo = { modo: r.modo, carro, evitar, placas: r.placas };
    const f = Math.min(1, (dt || 0.016) * 12);
    for (const id of Object.keys(porId)) {
      const v = porId[id], q = r.placas[id];
      if (!q) { esconder(v.p); continue; }
      let d = desliza[id];
      if (!d || !v.p.posRot) d = desliza[id] = { x: q.x, y: q.y };   // apareceu agora: nasce no lugar
      else { d.x += (q.x - d.x) * f; d.y += (q.y - d.y) * f; if (Math.abs(q.x - d.x) < 0.3 && Math.abs(q.y - d.y) < 0.3) { d.x = q.x; d.y = q.y; } }
      colocar(v, d.x, d.y);
    }
    // o escolhido por cima: a linha e o alvo dele vão para o fim do desenho
    if (est.sel !== selNoTopo) {
      selNoTopo = est.sel;
      const p = est.sel && pontos[est.sel];
      if (p) { p.lns.forEach((ln) => linhasG.appendChild(ln)); p.mk.forEach((g) => alvosG.appendChild(g)); }
    }
  }
  // põe a placa em (x, y) e liga cada alvo do sensor ao ponto mais perto da borda dela
  function colocar(v, x, y) {
    v.p.rot.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    v.p.posRot = { x, y, w: v.w, h: v.h };
    v.p.lns.forEach((ln, k) => {
      const s = v.p.sTela[k];
      if (!s) { attr(ln, 'visibility', 'hidden'); return; }
      const bx = Math.max(x, Math.min(x + v.w, s.x)), by = Math.max(y, Math.min(y + v.h, s.y));
      if (Math.hypot(bx - s.x, by - s.y) < 12) { attr(ln, 'visibility', 'hidden'); return; }
      linha(ln, s, bx, by, v.cl);
    });
  }

  // ── laço de desenho ──
  let rodando = false, ultimoT = 0, angRodas = 0, rolagem = 0, arfagem = 0, ultimoFluxo = '';
  // ritmo do dado: quanto o relógio do GPS andou por segundo de tela (ao vivo ≈ 1; replay 2× ≈ 2; pausado = 0).
  // As rodas giram e o ponto da força G deixa rastro SÓ enquanto chega ponto novo.
  const ritmo = { tPonto: null, parede: 0, valor: 0 };
  function lerRitmo(pac) {
    const gps = pac.itens.find((x) => x.id === 'gps'), tp = gps && gps.estado === 'ok' ? gps.tPonto : null, agora = performance.now();
    if (tp == null) { ritmo.tPonto = null; ritmo.valor = 0; return; }
    if (ritmo.tPonto != null && tp !== ritmo.tPonto && agora > ritmo.parede) ritmo.valor = Math.max(0, Math.min(8, (tp - ritmo.tPonto) / (agora - ritmo.parede)));
    if (tp !== ritmo.tPonto) { ritmo.tPonto = tp; ritmo.parede = agora; }
  }

  function tamanho() {
    const w = palco.clientWidth, h = palco.clientHeight; if (!w || !h) return false;
    const r = palco.getBoundingClientRect(), escala = r.width / w;
    const pr = Math.min(2, (win.devicePixelRatio || 1) * Math.max(escala, 0.5));
    if (ren.getPixelRatio() !== pr) ren.setPixelRatio(pr);
    const tam = ren.getSize(new THREE.Vector2());
    if (tam.x !== w || tam.y !== h) { ren.setSize(w, h, false); ren.domElement.style.width = w + 'px'; ren.domElement.style.height = h + 'px'; cam.aspect = w / h; cam.fov = anguloCamera(w / h); cam.updateProjectionMatrix(); linhasSvg.setAttribute('viewBox', '0 0 ' + w + ' ' + h); }
    return true;
  }
  function quadro(t) {
    if (!rodando) return;
    if (!raiz.isConnected || raiz.getClientRects().length === 0) { rodando = false; return; }
    win.requestAnimationFrame(quadro);
    if (!tamanho()) return;
    const dt = Math.min(0.1, ultimoT ? (t - ultimoT) / 1000 : 0.016); ultimoT = t;
    const pac = est.pacote;
    // câmera
    if (voo) {
      const f = Math.min(1, (t - voo.t0) / voo.ms), e = ease(f);
      cam.position.lerpVectors(voo.de, voo.para, e); ctl.target.lerpVectors(voo.alvoDe, voo.alvoPara, e);
      if (f >= 1) voo = null;
    }
    ctl.autoRotate = !!est.camadas.girar && !voo && !est.ajustar;
    ctl.update();
    // dado ao vivo: rodas, inclinação, força G
    const gps = pac && pac.itens.find((x) => x.id === 'gps'), acc = pac && pac.itens.find((x) => x.id === 'acelerometro');
    const kmh = gps && gps.estado === 'ok' ? (gps.valores.find((v) => v.chave === 'kmh') || {}).valor : null;
    const anda = kmh != null && ritmo.valor > 0 && performance.now() - ritmo.parede < 1500;
    if (anda) { angRodas += (kmhParaMs(kmh) / celtaRaio) * dt * ritmo.valor; celta.girarRodas(angRodas); }
    const gl = acc && acc.estado === 'ok' ? (acc.valores.find((v) => v.chave === 'gLong') || {}).valor : null;
    const ga = acc && acc.estado === 'ok' ? (acc.valores.find((v) => v.chave === 'gLat') || {}).valor : null;
    const temG = gl != null && ga != null && est.camadas.forcaG;
    const alvoRol = temG ? -Math.max(-1.6, Math.min(1.6, ga)) * 0.035 : 0, alvoArf = temG ? Math.max(-1.6, Math.min(1.6, gl)) * 0.022 : 0;
    rolagem += (alvoRol - rolagem) * Math.min(1, dt * 5); arfagem += (alvoArf - arfagem) * Math.min(1, dt * 5);
    celta.inclinar(rolagem, arfagem);
    gGrupo.visible = !!est.camadas.forcaG;
    gPonto.visible = gNucleo.visible = gRastro.visible = temG;
    if (temG) {
      const x = Math.max(-1.6, Math.min(1.6, gl)) * G_RAIO, z = Math.max(-1.6, Math.min(1.6, ga)) * G_RAIO;
      gNucleo.position.lerp(new THREE.Vector3(x, 0.06, z), Math.min(1, dt * 10)); gPonto.position.copy(gNucleo.position);
      if (anda) {
        if (gRastroN < RASTRO_N) gRastroN++;
        gRastroPos.copyWithin(3, 0, (RASTRO_N - 1) * 3); gRastroPos[0] = gNucleo.position.x; gRastroPos[1] = 0.02; gRastroPos[2] = gNucleo.position.z;
      }
      gRastroGeo.setDrawRange(0, gRastroN); gRastroGeo.attributes.position.needsUpdate = true;
    }
    if (temG) { gEl.hidden = false; const h = '<span>FORÇA G</span>' + 'frente/trás <b>' + numBR(gl, 2) + '</b> lateral <b>' + numBR(ga, 2) + '</b>'; if (gEl.innerHTML !== h) gEl.innerHTML = h; }
    else gEl.hidden = true;
    // brilho dos pontos (pulsa quando transmite; o alvo nítido é desenhado na tela, em pintarRotulos)
    const pulso = 0.5 + 0.5 * Math.sin(t / 1000 * Math.PI * 2 * 1.1);
    if (pac) for (const it of pac.itens) {
      const p = pontos[it.id]; if (!p) continue;
      const apagado = est.filtro && est.filtro !== it.estado;
      for (const m of p.marcas) {
        m.brilho.material.color.setHex(CORES[it.estado]);
        const base = est.sel === it.id ? 1.25 : 1;
        const b = it.estado === 'ok' ? 0.16 + 0.12 * pulso : it.estado === 'parado' ? 0.2 * (0.6 + 0.4 * Math.round(pulso)) : it.estado === 'aguardando' ? 0.09 : 0.0;
        m.brilho.scale.setScalar(Math.max(0.0001, b * base));
        m.brilho.material.opacity = apagado ? 0.08 : it.estado === 'aguardando' ? 0.4 : 0.95;
      }
    }
    const pSel = est.sel && pontos[est.sel];
    mira.visible = !!pSel;
    if (pSel) {
      // a mira do escolhido na cor do status dele (22/11 20h4x), como o alvo e o brilho
      const itSel = pac && pac.itens.find((x) => x.id === est.sel);
      mira.material.color.setHex(CORES[itSel ? itSel.estado : 'aguardando'] ?? CORES.aguardando);
      mira.position.copy(pSel.pts[0]); mira.scale.setScalar(0.17 + 0.03 * pulso); mira.material.rotation = t / 1600;
    }
    // fluxo
    fluxoGrupo.visible = !!est.camadas.dados;
    if (pac && est.camadas.dados) {
      for (const it of pac.itens) {
        const p = pontos[it.id]; if (!p || !p.fluxo) continue;
        for (const g of p.fluxo.gotas) {
          g.f = (g.f + dt * 0.42) % 1;
          g.s.position.copy(p.fluxo.curva.getPointAt(g.f));
          g.s.material.opacity = Math.sin(g.f * Math.PI) * (est.filtro && est.filtro !== it.estado ? 0.1 : 0.95);
        }
      }
    }
    noNucleo.rotation.y += dt * 0.8; noBrilho.scale.setScalar(0.5 + 0.12 * pulso);
    ren.render(cena, cam);
    pintarRotulos(dt);
  }

  function mostrar(painel, pacote) {
    est.pacote = pacote;
    if (raiz.parentNode !== painel) { painel.innerHTML = ''; painel.appendChild(raiz); est.ultimoLista = est.ultimoCab = ''; est.ultimoCard = null; }
    garantirPontos(pacote);
    lerRitmo(pacote);
    const assinatura = pacote.itens.map((i) => i.id + ':' + i.estado).join(',');
    if (assinatura !== ultimoFluxo) { refazerFluxo(pacote); ultimoFluxo = assinatura; }
    pintarHtml();
    if (!rodando) { rodando = true; ultimoT = 0; win.requestAnimationFrame(quadro); }
  }

  irVista('3d', true);
  pintarBotoes();
  celta.raioX(1);   // SEMPRE raio-X (21/11)
  return {
    mostrar,
    parar() { rodando = false; },
    /** Estado para as provas: o que está escolhido, a visão e as camadas. */
    estado: () => ({ sel: est.sel, vista: est.vista, filtro: est.filtro, camadas: Object.assign({}, est.camadas), rodando, raioX: celta.raioXAtual(),
      ajustar: est.ajustar, layout: JSON.parse(JSON.stringify(lay)),
      rodas: +angRodas.toFixed(3), ritmo: +ritmo.valor.toFixed(2), g: gNucleo.visible ? [+gNucleo.position.x.toFixed(3), +gNucleo.position.z.toFixed(3)] : null }),
    irVista, selecionar, ajustar,
    /** Para as provas: onde cada alvo e cada placa caem na tela agora (pixels do palco). */
    tela: () => Object.fromEntries(Object.keys(pontos).map((id) => [id, { alvos: (pontos[id].sTela || []).map((q) => (q ? [Math.round(q.x), Math.round(q.y)] : null)),
      placa: pontos[id].posRot ? [Math.round(pontos[id].posRot.x), Math.round(pontos[id].posRot.y), Math.round(pontos[id].posRot.w), Math.round(pontos[id].posRot.h)] : null }])),
    /** Para as provas: o último arranjo das placas (modo, carro na tela, o que se evitou e o lugar-alvo de cada placa). */
    arranjo: () => (arranjo ? JSON.parse(JSON.stringify(arranjo)) : null),
  };
}

export default { VISTAS, CAMADAS, carregarThree, criarVisaoEquipamentos, htmlMostrador };
