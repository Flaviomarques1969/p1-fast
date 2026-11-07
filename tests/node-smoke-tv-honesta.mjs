// node-smoke-tv-honesta.mjs — CATRACA da E1 da obra "TV do box ao vivo" (Flávio 27/10/2026:
// "esta tela não está funcionando corretamente"). A TV só diz AO VIVO quando é ao vivo.
// Casa da regra: web/command-box/cerebro/cerebro-tv-sinal.js. Offline, sem rede.
// Cada regra tem um CONTROLE que tem de dar o resultado oposto.
// Parte 2 confere, na FONTE da Vista Piloto, que o modo TV está ligado nos lugares certos.
import { readFileSync } from 'node:fs';
import { criarSinalTv, pontoBom, AO_VIVO_MS } from '../web/command-box/cerebro/cerebro-tv-sinal.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

const P = (tWall, extra = {}) => ({ lat: -15.7728, lng: -47.9001, kmh: 120, fix: 3, numSV: 14, tWall, source: 'racebox', ...extra });
const T0 = 1_800_000_000_000;

console.log('1) estados de partida');
{
  const s = criarSinalTv();
  t('ponte desligada → CONECTANDO', s.estado(T0).codigo === 'conectando');
  s.conexao('online');
  const e = s.estado(T0);
  t('ponte no ar sem ponto → AGUARDANDO O CARRO', e.codigo === 'aguardando' && e.texto === 'AGUARDANDO O CARRO' && !e.temDado, e);
  s.conexao('sem-ponte');
  t('ponte não carregou → SEM CONEXÃO', s.estado(T0).codigo === 'sem-conexao' && s.estado(T0).classe === 'cb-err');
}

console.log('2) ao vivo, queda e controle');
{
  const s = criarSinalTv(); s.conexao('online');
  for (let i = 0; i < 50; i++) s.chegou(P(T0 + i * 40), T0 + i * 40 + 120);   // 25 Hz, 120 ms de rede
  const ult = T0 + 49 * 40 + 120;
  const e = s.estado(ult + 100);
  t('fluxo normal → AO VIVO verde com dado', e.codigo === 'ao-vivo' && e.classe === 'cb-on' && e.temDado && e.sats === 14, e);
  const c = s.estado(ult + AO_VIVO_MS - 100);
  t('controle: 2,9 s sem ponto ainda é AO VIVO', c.codigo === 'ao-vivo', c);
  const q = s.estado(ult + 4200);
  t('4,2 s sem ponto → SEM SINAL HÁ 4 s, vermelho, sem dado', q.codigo === 'sem-sinal' && q.texto === 'SEM SINAL HÁ 4 s' && q.classe === 'cb-err' && !q.temDado, q);
  t('2 min sem ponto → "HÁ 2 min"', s.estado(ult + 125000).texto === 'SEM SINAL HÁ 2 min', s.estado(ult + 125000).texto);
  s.conexao('error');
  const x = s.estado(ult + 5000);
  t('ponte caiu → SEM CONEXÃO com a idade do último dado', x.codigo === 'sem-conexao' && /último dado há 5 s/.test(x.texto), x.texto);
}

console.log('3) ponto ruim não vale');
{
  t('fix 2 não é bom', !pontoBom(P(T0, { fix: 2 })));
  t('controle: fix 3 é bom', pontoBom(P(T0)));
  t('lat 0 não é bom', !pontoBom(P(T0, { lat: 0 })));
  t('controle: sem campo fix (simulador) é bom', pontoBom({ lat: -15.7, lng: -47.9, tWall: T0 }));
  const s = criarSinalTv(); s.conexao('online');
  s.chegou(P(T0), T0);
  for (let i = 1; i <= 100; i++) s.chegou(P(T0 + i * 40, { fix: 0, numSV: 3 }), T0 + i * 40);
  const e = s.estado(T0 + 4100);
  t('só chega fix ruim há 4 s → GPS SEM POSIÇÃO · 3 satélites (não AO VIVO)', e.codigo === 'sem-posicao' && e.texto === 'GPS SEM POSIÇÃO · 3 satélites' && !e.temDado, e);
  t('controle: o último ponto BOM continua sendo o de antes', s.ultimoBom().tWall === T0);
}

console.log('4) ordem: ponto velho nunca volta a tela');
{
  const s = criarSinalTv(); s.conexao('online');
  for (let i = 0; i <= 100; i++) s.chegou(P(T0 + i * 40), T0 + i * 40 + 100);
  const r = s.chegou(P(T0 + 50 * 40, { kmh: 222 }), T0 + 100 * 40 + 150);
  t('ponto 2 s mais velho que o exibido → maisNovo = false', r.bom && !r.maisNovo, r);
  t('controle: o exibido segue o mais novo (não o de 222 km/h)', s.ultimoBom().kmh === 120 && s.ultimoBom().tWall === T0 + 4000);
  const r2 = s.chegou(P(T0 + 101 * 40), T0 + 101 * 40 + 100);
  t('controle: ponto mais novo → maisNovo = true', r2.maisNovo);
  // depois do último novo, só chega fila velha durante 4 s
  const fim = T0 + 101 * 40 + 100;
  for (let i = 0; i < 100; i++) s.chegou(P(T0 + i * 10), fim + 100 + i * 40);
  const e = s.estado(fim + 4100);
  t('só fila velha chegando → ATRASADO … fila do notebook, sem dado novo', e.codigo === 'atrasado' && /fila do notebook/.test(e.texto) && !e.temDado, e);
  const d = s.chegou(P(T0 + 101 * 40), fim + 4200);
  t('mesmo carimbo de novo (duplicado) não é mais novo', !d.maisNovo);
}

console.log('5) idade pelo carimbo, não pela chegada');
{
  const s = criarSinalTv(); s.conexao('online');
  const ADIANTADA = 90_000;   // relógio da TV 90 s à frente do notebook
  for (let i = 0; i < 200; i++) s.chegou(P(T0 + i * 40), T0 + i * 40 + ADIANTADA + 80);
  const e = s.estado(T0 + 199 * 40 + ADIANTADA + 200);
  t('relógios divergentes 90 s, fluxo em dia → AO VIVO (não "atrasado 90 s")', e.codigo === 'ao-vivo', e);
  // rede trava 20 s; depois chega a fila inteira de uma vez, terminando num ponto 12 s velho
  const base = T0 + 199 * 40;
  const chegada = base + 20_000 + ADIANTADA;
  let ultimo;
  for (let i = 1; i <= 200; i++) { ultimo = base + i * 40; s.chegou(P(ultimo), chegada); }
  const a = s.estado(chegada + 50);
  const esperado = Math.round((chegada - ultimo - ADIANTADA - 80) / 1000);
  t('rajada da fila terminando em ponto velho → ATRASADO ' + esperado + ' s, com dado', a.codigo === 'atrasado' && a.atrasoS === esperado && a.temDado && a.classe === 'cb-wait', a);
  // a fila zera: volta a chegar em dia
  const novo = chegada + 500;
  s.chegou(P(novo - ADIANTADA - 80), novo);
  t('controle: fila zerou → volta a AO VIVO', s.estado(novo + 10).codigo === 'ao-vivo', s.estado(novo + 10));
}

console.log('6) janela do relógio esquece o passado (10 min)');
{
  const s = criarSinalTv({ janelaRelogioMs: 60_000 }); s.conexao('online');
  s.chegou(P(T0), T0 + 50);                        // ponto rápido antigo
  for (let i = 1; i <= 120; i++) s.chegou(P(T0 + i * 1000), T0 + i * 1000 + 2050);   // depois: 2 s a mais de atraso
  const e = s.estado(T0 + 120 * 1000 + 2100);
  t('após a janela, atraso fixo novo vira a referência (AO VIVO)', e.codigo === 'ao-vivo', e);
  const s2 = criarSinalTv({ janelaRelogioMs: 600_000 }); s2.conexao('online');
  s2.chegou(P(T0), T0 + 50);
  for (let i = 1; i <= 120; i++) s2.chegou(P(T0 + i * 1000), T0 + i * 1000 + 5050);
  const c = s2.estado(T0 + 120 * 1000 + 5100);
  t('controle: dentro da janela, o mesmo atraso (5 s) aparece como ATRASADO 5 s', c.codigo === 'atrasado' && c.atrasoS === 5, c);
}

console.log('7) a Vista Piloto usa a regra no modo TV (fonte)');
{
  const html = ler('_design-reference/mockup-command-box-vista-piloto.html');
  t('chave do modo TV (?tv=1 / ?canal=)', /window\.__modoTv\s*=/.test(html) && /classList\.add\('modo-tv'\)/.test(html));
  t('dono único: importa o cérebro do sinal', /import \{ criarSinalTv \} from '\/web\/command-box\/cerebro\/cerebro-tv-sinal\.js'/.test(html));
  // todos os escritores antigos do selo calados no modo TV (régua da fonte: cada função que pinta .cb-txt fora do dono)
  const setEstado = html.match(/function setEstado\(cls, txt\)\{[\s\S]{0,200}?\}/);
  t('setEstado calado no modo TV', setEstado && /if\(window\.__modoTv\) return;/.test(setEstado[0]), setEstado && setEstado[0]);
  t('tick: selo da demonstração só fora do modo TV', /else if\(_real !== _seloReal\)\{/.test(html));
  t('volta gravada DEV: rótulo vai para o dono no modo TV', /if\(rotuloDev && !window\.__modoTv\)/.test(html) && /window\.__tvGps\.rotuloDev = rotuloDev/.test(html));
  const escritores = (html.match(/querySelector\('\.cb-txt'\)/g) || []).length;
  t('régua: 4 lugares tocam o texto do selo (setEstado, tick, volta gravada, dono) — novo escritor reprova', escritores === 4, escritores);
  t('HUD no modo TV recebe GPS só pelo dono', /if\(!window\.__modoTv\) cb\.onGpsPoint\(onGps\);/.test(html));
  t('layout salvo no navegador não vale na TV', /function restore\(\)\{\s*if\(window\.__modoTv\) return false;/.test(html));
  t('controle remoto não edita', /addEventListener\('keydown', function\(e\)\{\s*if\(window\.__modoTv\) return;/.test(html));
  t('sem ponte → recarrega', /location\.reload\(\)/.test(html) && /sinal\.conexao\('sem-ponte'\)/.test(html));
  t('carro congela/some (sem relógio de demonstração)', /tv-carro-parado/.test(html) && /tv-carro-ausente/.test(html));
}

console.log('8) arquitetura: a casa está no registro');
{
  t('CONTRATO_DADOS registra cerebro-tv-sinal.js', /cerebro-tv-sinal\.js/.test(ler('docs/CONTRATO_DADOS.md')));
  t('trava de arquitetura conhece a casa', /cerebro-tv-sinal\.js/.test(ler('tests/node-smoke-arquitetura-dado.mjs')));
}

console.log('9) replay: selo curto e pequeno (Flávio 02/11 — rótulo cru "sessao-…" cobria a linha de volta na Apple TV)');
{
  const html = ler('_design-reference/mockup-command-box-vista-piloto.html');
  const m = html.match(/var rotuloCurtoDoReplay = (function\(id\)\{[\s\S]*?\n    \});/);
  t('a função do selo curto existe na fonte', !!m);
  if (m) {
    const f = (0, eval)('(' + m[1] + ')');
    t('manhã 31/10 14h19 UTC → REPLAY 31/10 · 11h19', f('sessao-2026-10-31T14-19-34-408') === 'REPLAY 31/10 · 11h19', f('sessao-2026-10-31T14-19-34-408'));
    t('tarde 31/10 16h35 UTC → REPLAY 31/10 · 13h35', f('sessao-2026-10-31T16-35-20-358') === 'REPLAY 31/10 · 13h35', f('sessao-2026-10-31T16-35-20-358'));
    t('virada do dia: 01/11 01h10 UTC → REPLAY 31/10 · 22h10', f('sessao-2026-11-01T01-10-00-000') === 'REPLAY 31/10 · 22h10', f('sessao-2026-11-01T01-10-00-000'));
    t('gravação do repositório 21-06 → REPLAY 21/06', f('21-06') === 'REPLAY 21/06');
    t('controle: nome fora do padrão → só REPLAY (nunca o nome cru)', f('qualquer-coisa') === 'REPLAY' && f('') === 'REPLAY');
    t('controle: nunca diz "ao vivo"', !/ao vivo/i.test(f('sessao-2026-10-31T14-19-34-408')));
  }
  t('replay-tv usa o selo curto (o rótulo cru saiu)', /rotuloDev = rotuloCurtoDoReplay\(mRepTv\[1\]\);/.test(html) && !/'REPLAY · GRAVAÇÃO '/.test(html));
  t('dono do selo marca cb-replay só no replay da TV', /classe: window\.__modoReplayTv \? 'cb-wait cb-replay' : 'cb-wait'/.test(html));
  t('CSS: selo do replay preso no quadro (escala da TV)', /html\.modo-tv #cb-live-selo\.cb-replay\{[^}]*font-size:calc\(11px \* var\(--tv-escala,1\)\)/.test(html));
}

console.log('10) atraso de verdade carro→TV e recibo a cada 10 s (item 3 da fila da arquitetura, 06/11/2026)');
{
  // relógio da TV = hora do GPS (internet); rede de 850 ms: o selo segue AO VIVO (relativo) e o absoluto mostra 850 ms
  const G = (tWall) => P(tWall, { relogio: 'gps' });
  const s = criarSinalTv(); s.conexao('online');
  for (let i = 0; i < 250; i++) s.chegou(G(T0 + i * 40), T0 + i * 40 + 850);
  const fim = T0 + 249 * 40 + 850;
  const e = s.estado(fim + 50);
  t('ponto com relogio gps: selo AO VIVO pelo relativo e atraso absoluto 850 ms', e.codigo === 'ao-vivo' && e.atrasoAbsMs === 850, e);
  const r = s.recibo(fim + 100);
  t('recibo: versão 1, 250 pontos, 250 com hora do GPS', r && r.versao === 1 && r.recebidos === 250 && r.pontos === 250 && r.pontosGps === 250, r);
  t('recibo: atraso absoluto menor/mediana/maior = 850', r && r.atrasoAbsMs && r.atrasoAbsMs.min === 850 && r.atrasoAbsMs.mediana === 850 && r.atrasoAbsMs.max === 850, r && r.atrasoAbsMs);
  t('recibo: janela começa na 1ª chegada e diz o estado e o último tWall', r && r.desdeMs === T0 + 850 && r.estado === 'ao-vivo' && r.ultimoTWall === T0 + 249 * 40, r);
  t('nada chegou depois do recibo → null (não manda recibo vazio)', s.recibo(fim + 10_100) === null);
  // rajada: 1 ponto de 3,2 s no meio de 9 rápidos → a mediana fica no normal e o maior mostra o pico
  for (let i = 0; i < 9; i++) s.chegou(G(fim + 20_000 + i * 40), fim + 20_000 + i * 40 + 300);
  s.chegou(G(fim + 20_400), fim + 20_400 + 3200);
  const r2 = s.recibo(fim + 25_000);
  t('rajada: mediana 300 ms e maior 3.200 ms no recibo', r2 && r2.atrasoAbsMs.mediana === 300 && r2.atrasoAbsMs.max === 3200 && r2.pontos === 10, r2 && r2.atrasoAbsMs);
  // controle 1: o MESMO fluxo sem relogio (Cockpit antigo) não tem atraso absoluto — o tWall pode ser do notebook
  const c = criarSinalTv(); c.conexao('online');
  for (let i = 0; i < 50; i++) c.chegou(P(T0 + i * 40), T0 + i * 40 + 850);
  const ce = c.estado(T0 + 49 * 40 + 900), cr = c.recibo(T0 + 49 * 40 + 900);
  t('controle: sem relogio → atrasoAbsMs null no estado e no recibo (pontosGps 0)', ce.atrasoAbsMs === null && cr.atrasoAbsMs === null && cr.pontosGps === 0 && cr.pontos === 50, { ce, cr });
  // controle 2: relogio 'notebook' (aparelho ainda sem data do GPS) também fica fora do absoluto
  const n = criarSinalTv(); n.conexao('online');
  n.chegou(P(T0, { relogio: 'notebook' }), T0 + 446_400_000);   // notebook 5 dias atrás: absoluto seria 5 dias
  t('controle: relogio notebook (5 dias errado) não vira atraso absoluto', n.estado(T0 + 446_400_100).atrasoAbsMs === null);
  // ponto sem posição conta como recebido, não como ponto
  const sp = criarSinalTv(); sp.conexao('online');
  sp.chegou({ lat: 0, lng: 0, fix: 0, numSV: 3, tWall: T0, relogio: 'gps' }, T0 + 500);
  const rsp = sp.recibo(T0 + 1000);
  t('GPS sem posição: recibo com recebidos 1, pontos 0, sem atraso', rsp && rsp.recebidos === 1 && rsp.pontos === 0 && rsp.atrasoAbsMs === null && rsp.estado === 'sem-posicao', rsp);
  // relógio da TV atrasado: o absoluto sai negativo (o erro aparece, não vira zero)
  const ng = criarSinalTv(); ng.conexao('online');
  ng.chegou(G(T0), T0 - 200);
  t('TV com relógio 200 ms atrasado → absoluto −200 (não esconde o erro)', ng.estado(T0).atrasoAbsMs === -200, ng.estado(T0));
  // teto de memória: página que não pede recibo não cresce sem fim
  const m = criarSinalTv(); m.conexao('online');
  for (let i = 0; i < 3000; i++) m.chegou(G(T0 + i * 40), T0 + i * 40 + 100);
  const rm = m.recibo(T0 + 3000 * 40 + 200);
  t('teto: 3.000 pontos contados, resumo sobre no máximo 2.000 amostras', rm.pontos === 3000 && rm.pontosGps === 2000, { pontos: rm.pontos, pontosGps: rm.pontosGps });
  // fonte: a página manda o recibo a cada 10 s pela ponte única, e a ponte publica no evento 'recibo-tv'
  const html = ler('_design-reference/mockup-command-box-vista-piloto.html');
  const bridge = ler('web/cockpit/cloud-bridge.js');
  t('Vista Piloto (modo TV): sinal.recibo → cb.publishReciboTv a cada 10.000 ms', /var r = sinal\.recibo\(Date\.now\(\)\);\s*if\(r && typeof cb\.publishReciboTv === 'function'\) cb\.publishReciboTv\(/.test(html) && /\}, 10000\);/.test(html));
  t('ponte: publishReciboTv manda o evento recibo-tv', /export function publishReciboTv\(recibo\)/.test(bridge) && /event: 'recibo-tv', payload: recibo/.test(bridge));
  t('controle: a página não abre conexão própria para o recibo', !/createClient/.test(html));
}

console.log(`\n${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
