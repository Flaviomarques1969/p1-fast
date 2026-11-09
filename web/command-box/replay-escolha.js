// ═══════════════════════════════════════════════════════════
// replay-escolha.js — JANELA da pesquisa por data do replay da TV (obra 08/11/2026)
// ═══════════════════════════════════════════════════════════
// Pedido do Flávio (janela «P1BOX - replay por data na TV web»): «crie uma função clicando em ao vivo para abrir uma
// janela com pesquisa por data onde a gente possa clicar em um stint, em uma volta, ou um trecho e fazer o replay dela
// no visão geral. permita também escolher outra volta, outro stint ou um trecho (para stint ou volta sempre será uma
// volta para comparação com o stint completo ou com alguma outra volta somente. Se for um trecho, sempre será o mesmo
// tipo de trecho em alguma volta de algum stint. permita acelecar ou reduzir a velocidade de play do vídeo ou pausar.»
//
// Esta peça SÓ desenha e aperta botão. As regras (dias de Brasília, stints, trechos, o que a comparação aceita) moram
// em cerebro/catalogo-replay.js; a leitura da nuvem é a porta única web/cockpit/arquivo-sessoes.js (via replay-tv.js
// carregarSessaoReplay); o índice da sessão é o do próprio replay (cerebro-replay.js indexarSessao, com o MESMO cérebro
// da TV). A escolha vira endereço (montarBusca) e a TV recarrega no replay — velocidade e pausa ficam na barra do
// replay (replay-tv.js). Catraca: tests/node-smoke-tv-replay-escolha.mjs (parte da janela).

import { sessoesPorData, stintsDaSessao, trechosDaVolta, tipoDaComparacao, comparacaoAceita, montarBusca, lerEscolha,
  rotuloDaVolta, quandoDaSessao, melhorVoltaDoIndice, linhasDaComparacao, ajustarComparacao } from './cerebro/catalogo-replay.js';
import { indexarSessao } from './cerebro/cerebro-replay.js';
import { carregarSessaoReplay } from './replay-tv.js';

export const LIMITE_SESSOES = 200;
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const dd = n => (n < 10 ? '0' : '') + n;
const esc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** 72,345 s → «1:12,345» (volta) · casas = decimais. */
export function fmtTempo(s, casas = 3) {
  if (s == null || !isFinite(s)) return '—';
  const m = Math.floor(s / 60), r = s - m * 60;
  const t = r.toFixed(casas).replace('.', ',');
  return m > 0 ? m + ':' + (r < 10 ? '0' : '') + t : t + ' s';
}
/** duração da sessão: «14 min» / «1 h 05». */
export function fmtDuracao(s) {
  if (s == null || !isFinite(s)) return '';
  const min = Math.round(s / 60);
  return min < 60 ? min + ' min' : Math.floor(min / 60) + ' h ' + dd(min % 60);
}

/** Meses ('AAAA-MM') que têm sessão, o mais novo primeiro. */
export function mesesComSessao(dias) {
  return Array.from(new Set((dias || []).map(d => d.dia.slice(0, 7)))).sort((a, b) => (a < b ? 1 : -1));
}

/**
 * Grade do mês (domingo primeiro): { rotulo:'outubro de 2026', semanas:[[ {dia,n,qtd}|null ×7 ]…] }.
 * qtd = sessões naquele dia (0 = dia sem sessão, não clicável).
 */
export function calendarioDoMes(anoMes, dias) {
  const [a, m] = anoMes.split('-').map(Number);
  const qtd = new Map((dias || []).map(d => [d.dia, d.sessoes.length]));
  const primeiro = new Date(Date.UTC(a, m - 1, 1)).getUTCDay(), total = new Date(Date.UTC(a, m, 0)).getUTCDate();
  const casas = [];
  for (let i = 0; i < primeiro; i++) casas.push(null);
  for (let n = 1; n <= total; n++) { const dia = a + '-' + dd(m) + '-' + dd(n); casas.push({ dia, n, qtd: qtd.get(dia) || 0 }); }
  while (casas.length % 7) casas.push(null);
  const semanas = [];
  for (let i = 0; i < casas.length; i += 7) semanas.push(casas.slice(i, i + 7));
  return { rotulo: MESES[m - 1] + ' de ' + a, semanas };
}

/** Rótulo do que vai tocar: «Stint 2 · 31/10 11h19» · «V3 · 31/10 11h19» · «Curva 1 · V3 · 31/10 11h19». */
export function rotuloDoPrincipal(p) {
  if (!p) return null;
  if (p.tipo === 'stint') { const q = quandoDaSessao(p.sessao); return 'Stint ' + p.stint + (q ? ' · ' + q.diaRotulo + (/^\d/.test(q.hora) ? ' ' + q.hora : '') : ''); }
  if (p.tipo === 'volta') return rotuloDaVolta(p.sessao, p.volta);
  if (p.tipo === 'trecho') return rotuloDaVolta(p.sessao, p.volta, p.trechoNome || 'trecho ' + p.trecho);
  return null;
}

const ICONE = {
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  antes: '<path d="M15 5l-7 7 7 7"/>',
  depois: '<path d="M9 5l7 7-7 7"/>',
  tocar: '<path d="M8 5l11 7-11 7z"/>',
  vivo: '<path d="M4 12h3l2-5 4 10 2-5h5"/>',
};
const svg = d => '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + d + '</svg>';

const ESTILO = `
.rpe-fundo{position:fixed;inset:0;z-index:10050;background:rgba(4,5,8,.72);display:flex;align-items:center;justify-content:center;
  font:500 clamp(14px,1.55vh,20px)/1.3 'JetBrains Mono','SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums;color:#F5F0E0;}
.rpe-janela{box-sizing:border-box;width:min(1560px,96vw);height:min(900px,92vh);background:#0d1016;border:1px solid #262a33;border-radius:14px;
  box-shadow:0 30px 80px rgba(0,0,0,.6);display:flex;flex-direction:column;overflow:hidden;}
.rpe-topo{display:flex;align-items:center;gap:1.2em;padding:.9em 1.2em;border-bottom:1px solid #1d2129;}
.rpe-titulo{font-weight:700;letter-spacing:.12em;color:#D4AF37;}
.rpe-estado{flex:1;color:#9aa0aa;font-size:.88em;min-height:1.3em;}
.rpe-estado.rpe-erro{color:#f0b35a;}
.rpe-corpo{flex:1;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.25fr) minmax(0,1.05fr);min-height:0;}
.rpe-col{display:flex;flex-direction:column;min-height:0;padding:1em 1.1em;border-right:1px solid #1d2129;gap:.7em;}
.rpe-col:last-child{border-right:none;}
.rpe-col h3{margin:0;font-size:.82em;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#9aa0aa;}
.rpe-col h3 b{color:#F5F0E0;font-weight:700;}
.rpe-rolar{overflow:auto;min-height:0;flex:1;scrollbar-width:thin;scrollbar-color:#2a2f3a transparent;padding-right:.3em;}
.rpe-rolar::-webkit-scrollbar{width:6px;} .rpe-rolar::-webkit-scrollbar-thumb{background:#2a2f3a;border-radius:3px;}
.rpe-rolar::-webkit-scrollbar-track{background:transparent;}
.rpe-fraco{color:#7d828c;} .rpe-ouro{color:#D4AF37;} .rpe-comp{color:#86c9a2;}
.rpe-aviso{color:#9aa0aa;font-size:.88em;}
button.rpe-bt{font:inherit;color:#F5F0E0;background:#141821;border:1px solid #2a2f3a;border-radius:8px;padding:.45em .7em;cursor:pointer;
  display:flex;align-items:center;gap:.5em;text-align:left;}
button.rpe-bt:hover{background:#1a1f2a;}
button.rpe-bt:focus-visible{outline:3px solid #D4AF37;outline-offset:2px;}
button.rpe-bt[aria-pressed="true"]{border-color:#D4AF37;color:#D4AF37;background:rgba(212,175,55,.10);}
button.rpe-bt[disabled]{cursor:default;color:#5c616b;background:#11141b;}
.rpe-col-comp button.rpe-bt[aria-pressed="true"]{border-color:#86c9a2;color:#86c9a2;background:rgba(134,201,162,.10);}
button.rpe-bt svg{font-size:1.1em;flex:none;}
.rpe-fecha{padding:.4em .55em;}
.rpe-mes{display:flex;align-items:center;justify-content:space-between;gap:.6em;}
.rpe-mes span{font-weight:700;text-transform:capitalize;}
.rpe-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:.3em;}
.rpe-cal .rpe-sem{text-align:center;font-size:.78em;color:#7d828c;padding:.2em 0;}
.rpe-cal button.rpe-bt{justify-content:center;padding:.5em 0;}
.rpe-cal .rpe-vazio{padding:.5em 0;text-align:center;color:#3a3f49;}
.rpe-cal button.rpe-bt[data-tem="1"]:not([aria-pressed="true"]){color:#D4AF37;}
.rpe-lista{display:flex;flex-direction:column;gap:.4em;}
.rpe-lista button.rpe-bt{width:100%;justify-content:space-between;}
.rpe-chips{display:flex;flex-wrap:wrap;gap:.4em;}
.rpe-stint{display:flex;flex-direction:column;gap:.45em;margin-bottom:.9em;}
.rpe-stint > button.rpe-bt{justify-content:space-between;font-weight:700;}
.rpe-voltas{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.6em,1fr));gap:.35em;}
.rpe-voltas button.rpe-bt{flex-direction:column;align-items:flex-start;gap:.1em;padding:.4em .6em;}
.rpe-voltas small,.rpe-lista small{font-size:.78em;color:#7d828c;}
.rpe-voltas button[aria-pressed="true"] small{color:inherit;opacity:.8;}
.rpe-trechos{border-top:1px solid #1d2129;padding-top:.7em;display:flex;flex-direction:column;gap:.45em;max-height:38%;min-height:0;}
.rpe-trechos .rpe-rolar{display:grid;grid-template-columns:repeat(auto-fill,minmax(12em,1fr));gap:.35em;align-content:start;}
.rpe-trechos button.rpe-bt{justify-content:space-between;}
.rpe-pe{display:flex;align-items:center;gap:1em;padding:.9em 1.2em;border-top:1px solid #1d2129;}
.rpe-resumo{flex:1;display:flex;flex-direction:column;gap:.15em;}
.rpe-resumo .rpe-motivo{font-size:.86em;color:#f0b35a;}
.rpe-bts{display:flex;gap:.6em;}
.rpe-bts button.rpe-bt{min-width:9em;justify-content:center;font-weight:700;}
.rpe-bts button.rpe-replay{border-color:#D4AF37;color:#0d1016;background:#D4AF37;}
.rpe-bts button.rpe-replay:hover{background:#e2c25a;}
.rpe-bts button.rpe-replay[disabled]{color:#5c616b;background:#11141b;border-color:#2a2f3a;}
`;

/**
 * Abre a janela. Devolve { fechar, estado, pronto } (pronto = promessa da 1ª pintura com a lista da nuvem).
 * @param {object}   o
 * @param {Function} o.criarCerebro  () => o MESMO cérebro da TV (criarCerebroGpsTv({ guardarVoltas: true }))
 * @param {string}   [o.busca]       location.search de agora (replay = já vem escolhido)
 * @param {Function} [o.ir]          (busca) => navega; padrão: location.search = busca (a TV recarrega no replay)
 * @param {Function} [o.listar]      () => lista da nuvem (padrão: arquivo-sessoes.js listarSessoes)
 * @param {Function} [o.carregar]    (id) => { pontos } (padrão: replay-tv.js carregarSessaoReplay)
 * @param {boolean}  [o.incluirDev]  mostra a gravação de DEV (padrão: só em localhost)
 */
export function abrirEscolhaReplay({ criarCerebro, busca, ir, listar, carregar, incluirDev, win = globalThis.window } = {}) {
  const doc = win.document;
  const velha = doc.querySelector('[data-rpe]');
  if (velha && velha.__rpe) return velha.__rpe;   // já aberta: não abre duas
  if (!doc.getElementById('rpe-estilo')) {
    const st = doc.createElement('style'); st.id = 'rpe-estilo'; st.textContent = ESTILO; doc.head.appendChild(st);
  }
  busca = busca != null ? busca : win.location.search;
  const host = (win.location && win.location.hostname) || '';
  if (incluirDev == null) incluirDev = host === 'localhost' || host === '127.0.0.1';
  ir = ir || (b => { win.location.search = b; });
  listar = listar || (async () => (await import('../cockpit/arquivo-sessoes.js')).listarSessoes({ limite: LIMITE_SESSOES }));
  carregar = carregar || (id => carregarSessaoReplay(id, { fetchFn: (u, op) => win.fetch(u, op) }));

  const inicial = lerEscolha(busca);
  const emReplay = !!inicial.principal;
  const S = {
    dias: [], mes: null, dia: null, sessao: null, principal: null, voltaFoco: null,
    compDia: null, compSessao: null, comp: null,
    status: 'buscando as sessões gravadas na nuvem…', erro: false,
  };
  const indices = new Map();   // sessão → { indice, stints, melhor } | { erro } | 'carregando'

  const fundo = doc.createElement('div');
  fundo.className = 'rpe-fundo'; fundo.setAttribute('data-rpe', '');
  fundo.innerHTML = '<div class="rpe-janela" role="dialog" aria-modal="true" aria-label="Escolher o replay">'
    + '<div class="rpe-topo"><div class="rpe-titulo">REPLAY · ESCOLHER</div><div class="rpe-estado" data-rpe-estado></div>'
    + '<button class="rpe-bt rpe-fecha" data-acao="fechar" title="fechar (Esc)">' + svg(ICONE.fechar) + '</button></div>'
    + '<div class="rpe-corpo">'
    + '<section class="rpe-col rpe-col-data" data-rpe-data></section>'
    + '<section class="rpe-col rpe-col-tocar" data-rpe-tocar></section>'
    + '<section class="rpe-col rpe-col-comp" data-rpe-comp></section>'
    + '</div>'
    + '<div class="rpe-pe"><div class="rpe-resumo" data-rpe-resumo></div><div class="rpe-bts">'
    + (emReplay ? '<button class="rpe-bt" data-acao="ao-vivo" title="sair do replay e voltar à transmissão ao vivo">' + svg(ICONE.vivo) + '<span>Voltar ao vivo</span></button>' : '')
    + '<button class="rpe-bt" data-acao="fechar">Fechar</button>'
    + '<button class="rpe-bt rpe-replay" data-acao="replay">' + svg(ICONE.tocar) + '<span>Replay</span></button>'
    + '</div></div></div>';
  doc.body.appendChild(fundo);
  const $ = s => fundo.querySelector(s);

  // ── leitura: índice de uma sessão (baixa uma vez, indexa uma vez) ──
  function pedirIndice(id) {
    if (!id || indices.has(id)) return;
    indices.set(id, 'carregando');
    const q = quandoDaSessao(id);
    S.status = 'baixando a sessão ' + (q ? q.diaRotulo + ' ' + q.hora : id) + '…'; S.erro = false; pintar();
    Promise.resolve().then(() => carregar(id)).then(r => {
      const pontos = (r && r.pontos) || [];
      if (!pontos.length) throw new Error('sessão sem pontos de GPS');
      const indice = indexarSessao(pontos, criarCerebro);
      indices.set(id, { indice, stints: stintsDaSessao(indice), melhor: melhorVoltaDoIndice(indice) });
      S.status = ''; S.erro = false;
      // a comparação que veio do endereço ganha o nome do trecho quando o índice chega
      if (S.comp && S.comp.sessao === id) S.comp = ajustarComparacao(S.principal, S.comp, indice) || S.comp;
      if (S.principal && S.principal.sessao === id && S.principal.tipo === 'trecho' && !S.principal.trechoNome) {
        const v = indice.voltas.find(x => x.n === S.principal.volta), tr = v && trechosDaVolta(v).find(x => x.i === S.principal.trecho);
        if (tr) S.principal = { ...S.principal, trechoNome: tr.nome };
      }
      pintar();
    }).catch(e => {
      indices.set(id, { erro: String((e && e.message) || e) });
      S.status = 'não deu para abrir a sessão: ' + String((e && e.message) || e); S.erro = true; pintar();
    });
  }
  const indiceDe = id => { const x = indices.get(id); return x && x !== 'carregando' && !x.erro ? x : null; };

  // ── escolhas ──
  function escolherDia(dia) {
    S.dia = dia; S.mes = dia.slice(0, 7);
    const d = S.dias.find(x => x.dia === dia);
    if (d && d.sessoes.length === 1) escolherSessao(d.sessoes[0].id);
    else if (d && !d.sessoes.some(s => s.id === S.sessao)) { S.sessao = null; }
  }
  function escolherSessao(id) {
    if (S.sessao !== id) { S.sessao = id; S.principal = null; S.voltaFoco = null; S.comp = null; }
    const q = quandoDaSessao(id);
    if (q) { S.dia = q.dia; S.mes = q.dia.slice(0, 7); }
    if (!S.compSessao) { S.compSessao = id; S.compDia = q ? q.dia : null; }
    pedirIndice(id);
  }
  function mudarPrincipal(p) {
    S.principal = p;
    const ic = indiceDe(S.compSessao);
    S.comp = ajustarComparacao(p, S.comp, ic && ic.indice);
  }

  // ── pintura ──
  function linhaVolta(v, melhor, pressed, acao, extra) {
    const marca = v.descarte ? '<small>' + esc(v.descarte) + '</small>' : v.n === melhor ? '<small class="rpe-ouro">melhor</small>' : '<small>&nbsp;</small>';
    return '<button class="rpe-bt" data-acao="' + acao + '" data-n="' + v.n + '" aria-pressed="' + pressed + '"' + (extra || '') + '>'
      + '<span><b>V' + v.n + '</b> ' + fmtTempo(v.tempoS) + '</span>' + marca + '</button>';
  }

  function pintarData() {
    const meses = mesesComSessao(S.dias);
    let h = '<h3>1 · Data</h3>';
    if (!S.dias.length) { $('[data-rpe-data]').innerHTML = h + '<div class="rpe-aviso">' + (S.erro ? 'sem lista de sessões' : 'carregando…') + '</div>'; return; }
    if (!S.mes) S.mes = meses[0];
    const i = meses.indexOf(S.mes), cal = calendarioDoMes(S.mes, S.dias);
    h += '<div class="rpe-mes"><button class="rpe-bt" data-acao="mes" data-v="' + (meses[i + 1] || '') + '"' + (meses[i + 1] ? '' : ' disabled') + ' title="mês anterior com sessão">' + svg(ICONE.antes) + '</button>'
      + '<span>' + esc(cal.rotulo) + '</span>'
      + '<button class="rpe-bt" data-acao="mes" data-v="' + (i > 0 ? meses[i - 1] : '') + '"' + (i > 0 ? '' : ' disabled') + ' title="próximo mês com sessão">' + svg(ICONE.depois) + '</button></div>';
    h += '<div class="rpe-cal">' + SEMANA.map(s => '<div class="rpe-sem">' + s + '</div>').join('');
    for (const sem of cal.semanas) for (const c of sem) {
      if (!c) { h += '<div class="rpe-vazio"></div>'; continue; }
      h += c.qtd ? '<button class="rpe-bt" data-acao="dia" data-v="' + c.dia + '" data-tem="1" aria-pressed="' + (c.dia === S.dia) + '" title="' + c.qtd + (c.qtd > 1 ? ' sessões' : ' sessão') + '">' + c.n + '</button>'
        : '<div class="rpe-vazio">' + c.n + '</div>';
    }
    h += '</div>';
    const d = S.dias.find(x => x.dia === S.dia);
    h += '<h3>Sessões ' + (d ? 'de <b>' + d.diaRotulo + '</b>' : '') + '</h3><div class="rpe-rolar"><div class="rpe-lista">';
    if (!d) h += '<div class="rpe-aviso">clique num dia dourado do calendário</div>';
    else for (const s of d.sessoes) {
      h += '<button class="rpe-bt" data-acao="sessao" data-v="' + esc(s.id) + '" aria-pressed="' + (s.id === S.sessao) + '"><span>' + esc(s.hora) + '</span><small>'
        + (s.dev ? 'repositório' : fmtDuracao(s.duracaoS)) + '</small></button>';
    }
    h += '</div></div>';
    $('[data-rpe-data]').innerHTML = h;
  }

  function pintarTocar() {
    const ix = indiceDe(S.sessao), est = indices.get(S.sessao);
    let h = '<h3>2 · Tocar</h3>';
    if (!S.sessao) { $('[data-rpe-tocar]').innerHTML = h + '<div class="rpe-aviso">escolha a data e a sessão</div>'; return; }
    if (!ix) { $('[data-rpe-tocar]').innerHTML = h + '<div class="rpe-aviso">' + (est && est.erro ? 'sessão indisponível: ' + esc(est.erro) : 'baixando e lendo a sessão…') + '</div>'; return; }
    const p = S.principal, voltaSel = p && (p.tipo === 'volta' || p.tipo === 'trecho') ? p.volta : null;
    const foco = S.voltaFoco != null ? S.voltaFoco : voltaSel;
    h += '<div class="rpe-aviso">clique num stint, numa volta ou, embaixo, num trecho da volta</div><div class="rpe-rolar">';
    if (!ix.stints.length) h += '<div class="rpe-aviso">nenhuma volta fechada nesta sessão</div>';
    for (const st of ix.stints) {
      h += '<div class="rpe-stint"><button class="rpe-bt" data-acao="stint" data-k="' + st.k + '" aria-pressed="' + (!!p && p.tipo === 'stint' && p.stint === st.k) + '">'
        + '<span>Stint ' + st.k + '</span><small>' + st.voltas.length + (st.voltas.length > 1 ? ' voltas' : ' volta') + ' · ' + st.validas + (st.validas === 1 ? ' válida' : ' válidas')
        + ' · ' + fmtTempo(st.tempoS, 1) + (st.temParada ? ' · com parada' : '') + '</small></button><div class="rpe-voltas">';
      for (const n of st.voltas) { const v = ix.indice.voltas.find(x => x.n === n); if (v) h += linhaVolta(v, ix.melhor, !!p && p.tipo === 'volta' && p.volta === n, 'volta'); }
      h += '</div></div>';
    }
    h += '</div>';
    const vf = foco != null ? ix.indice.voltas.find(x => x.n === foco) : null;
    h += '<div class="rpe-trechos"><h3>Trechos ' + (vf ? 'da <b>V' + vf.n + '</b>' : '') + '</h3>';
    if (!vf) h += '<div class="rpe-aviso">escolha uma volta para ver os trechos dela</div>';
    else {
      const trs = trechosDaVolta(vf);
      h += '<div class="rpe-rolar">' + (trs.length ? trs.map(tr => '<button class="rpe-bt" data-acao="trecho" data-n="' + vf.n + '" data-i="' + tr.i + '" aria-pressed="'
        + (!!p && p.tipo === 'trecho' && p.volta === vf.n && p.trecho === tr.i) + '"><span>' + esc(tr.nome) + '</span><small>' + fmtTempo(tr.tempoS, 2) + '</small></button>').join('')
        : '<div class="rpe-aviso">esta volta não tem trechos marcados</div>') + '</div>';
    }
    h += '</div>';
    $('[data-rpe-tocar]').innerHTML = h;
  }

  function pintarComp() {
    const p = S.principal, tipo = tipoDaComparacao(p);
    let h = '<h3>3 · Comparar com</h3>';
    h += '<div class="rpe-aviso">' + (!tipo ? 'escolha primeiro o que vai tocar'
      : tipo === 'volta' ? (p.tipo === 'stint' ? 'o stint inteiro' : 'a volta') + ' se compara com <b class="rpe-comp">uma volta inteira</b>, de qualquer dia'
      : 'o trecho se compara com <b class="rpe-comp">o mesmo trecho' + (p.trechoNome ? ' (' + esc(p.trechoNome) + ')' : '') + '</b> em outra volta') + '</div>';
    h += '<button class="rpe-bt" data-acao="sem-comp" aria-pressed="' + (!S.comp) + '"><span>Sem comparação</span></button>';
    if (tipo) {
      h += '<div class="rpe-chips">' + S.dias.map(d => '<button class="rpe-bt" data-acao="comp-dia" data-v="' + d.dia + '" aria-pressed="' + (d.dia === S.compDia) + '">' + d.diaRotulo + '</button>').join('') + '</div>';
      const d = S.dias.find(x => x.dia === S.compDia);
      if (d && d.sessoes.length > 1) h += '<div class="rpe-chips">' + d.sessoes.map(s => '<button class="rpe-bt" data-acao="comp-sessao" data-v="' + esc(s.id) + '" aria-pressed="' + (s.id === S.compSessao) + '">' + esc(s.hora) + '</button>').join('') + '</div>';
      const ic = indiceDe(S.compSessao), est = indices.get(S.compSessao);
      h += '<div class="rpe-rolar"><div class="rpe-voltas">';
      if (!S.compSessao || (d && !d.sessoes.some(s => s.id === S.compSessao))) h += '<div class="rpe-aviso">escolha a sessão da comparação</div>';
      else if (!ic) h += '<div class="rpe-aviso">' + (est && est.erro ? 'sessão indisponível' : 'baixando e lendo a sessão…') + '</div>';
      else for (const l of linhasDaComparacao(p, S.compSessao, ic.indice)) {
        const sel = !!S.comp && S.comp.sessao === S.compSessao && S.comp.volta === l.n;
        const marca = l.descarte ? '<small>' + esc(l.descarte) + '</small>' : l.melhor ? '<small class="rpe-ouro">melhor</small>' : '<small>&nbsp;</small>';
        h += '<button class="rpe-bt" data-acao="comp-volta" data-n="' + l.n + '" aria-pressed="' + sel + '"' + (l.ok ? '' : ' disabled title="' + esc(l.motivo) + '"') + '>'
          + '<span><b>V' + l.n + '</b> ' + (tipo === 'trecho' ? fmtTempo(l.trecho && l.trecho.tempoS, 2) : fmtTempo(l.tempoS)) + '</span>' + marca + '</button>';
      }
      h += '</div></div>';
    }
    $('[data-rpe-comp]').innerHTML = h;
  }

  function pintarPe() {
    const p = S.principal, c = S.comp;
    const r = rotuloDoPrincipal(p);
    let motivo = null;
    if (!p) motivo = 'escolha um stint, uma volta ou um trecho';
    else if (c) { const j = comparacaoAceita(p, c); if (!j.ok) motivo = j.motivo; }
    $('[data-rpe-resumo]').innerHTML = '<div>Tocar: ' + (r ? '<b class="rpe-ouro">' + esc(r) + '</b>' : '<span class="rpe-fraco">—</span>') + '</div>'
      + '<div>Comparar com: ' + (c ? '<b class="rpe-comp">' + esc(rotuloDaVolta(c.sessao, c.volta, c.trecho != null ? (c.trechoNome || 'trecho ' + c.trecho) : null)) + '</b>' : '<span class="rpe-fraco">sem comparação</span>') + '</div>'
      + (motivo ? '<div class="rpe-motivo">' + esc(motivo) + '</div>' : '');
    $('[data-acao="replay"]').disabled = !p || !!motivo;
  }

  function pintar() {
    const e = $('[data-rpe-estado]');
    e.textContent = S.status || ''; e.classList.toggle('rpe-erro', !!S.erro);
    pintarData(); pintarTocar(); pintarComp(); pintarPe();
  }

  // ── cliques (um ouvinte só, pela ação do botão) ──
  function fechar() {
    win.removeEventListener('keydown', teclas, true);
    fundo.remove();
  }
  fundo.addEventListener('click', ev => {
    if (ev.target === fundo) { fechar(); return; }
    const b = ev.target.closest('button[data-acao]');
    if (!b || b.disabled) return;
    const a = b.getAttribute('data-acao'), v = b.getAttribute('data-v'), n = +b.getAttribute('data-n');
    if (a === 'fechar') { fechar(); return; }
    if (a === 'ao-vivo') { fechar(); ir(montarBusca(busca, null)); return; }
    if (a === 'replay') { if (S.principal) { fechar(); ir(montarBusca(busca, S.principal, S.comp)); } return; }
    if (a === 'mes' && v) S.mes = v;
    else if (a === 'dia') escolherDia(v);
    else if (a === 'sessao') escolherSessao(v);
    else if (a === 'stint') { mudarPrincipal({ tipo: 'stint', sessao: S.sessao, stint: +b.getAttribute('data-k') }); S.voltaFoco = null; }
    else if (a === 'volta') { mudarPrincipal({ tipo: 'volta', sessao: S.sessao, volta: n }); S.voltaFoco = n; }
    else if (a === 'trecho') {
      const ix = indiceDe(S.sessao), vv = ix && ix.indice.voltas.find(x => x.n === n), i = +b.getAttribute('data-i');
      const tr = vv && trechosDaVolta(vv).find(x => x.i === i);
      mudarPrincipal({ tipo: 'trecho', sessao: S.sessao, volta: n, trecho: i, trechoNome: tr ? tr.nome : null });
    } else if (a === 'sem-comp') S.comp = null;
    else if (a === 'comp-dia') {
      S.compDia = v;
      const d = S.dias.find(x => x.dia === v);
      if (d && !d.sessoes.some(s => s.id === S.compSessao)) S.compSessao = d.sessoes.length === 1 ? d.sessoes[0].id : null;
      pedirIndice(S.compSessao);
    } else if (a === 'comp-sessao') { S.compSessao = v; pedirIndice(v); }
    else if (a === 'comp-volta') {
      const ic = indiceDe(S.compSessao), l = ic && linhasDaComparacao(S.principal, S.compSessao, ic.indice).find(x => x.n === n);
      if (l && l.ok) S.comp = l.comp;
    }
    pintar();
  });
  // teclado: Esc fecha; enquanto a janela está aberta, as teclas não chegam ao replay (espaço, setas) nem à TV
  function teclas(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); fechar(); }
    ev.stopPropagation();
  }
  win.addEventListener('keydown', teclas, true);

  // ── começo: escolha que já veio do endereço (replay) ──
  if (inicial.principal) {
    const p = inicial.principal;
    S.sessao = p.sessao; S.principal = p.tipo === 'sessao' ? null : p; S.voltaFoco = p.volta != null ? p.volta : null;
    const q = quandoDaSessao(p.sessao); if (q) { S.dia = q.dia; S.mes = q.dia.slice(0, 7); }
    S.comp = inicial.comp; S.compSessao = inicial.comp ? inicial.comp.sessao : p.sessao;
    const qc = quandoDaSessao(S.compSessao); S.compDia = qc ? qc.dia : null;
    pedirIndice(S.sessao); pedirIndice(S.compSessao);
  }
  pintar();

  const pronto = Promise.resolve().then(() => listar()).then(lista => {
    S.dias = sessoesPorData(lista, { incluirDev });
    if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
    if (S.status === 'buscando as sessões gravadas na nuvem…') S.status = '';
    if (!S.dias.length) { S.status = 'nenhuma sessão gravada na nuvem'; S.erro = true; }
  }).catch(e => {
    S.dias = sessoesPorData([], { incluirDev });
    if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
    S.status = 'não deu para ler a lista da nuvem: ' + String((e && e.message) || e); S.erro = true;
  }).then(() => pintar());

  const api = { fechar, estado: () => ({ ...S, principal: S.principal && { ...S.principal }, comp: S.comp && { ...S.comp } }), pronto, elemento: fundo };
  fundo.__rpe = api;
  win.__tvEscolha = api;
  return api;
}
