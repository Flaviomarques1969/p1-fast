// node-smoke-tv-replay.mjs — CATRACA do replay da TV do box (pedido do Flávio, 30/10/2026: "replay completo de um
// stint ou de uma volta com o vídeo, pista e dados da volta na tv box todos sincronizados com pausa, retorno e
// avanço ou criação de loop em um trecho"). Casa: web/command-box/cerebro/cerebro-replay.js; carimbos inicioT/fimT
// da volta e dos trechos: web/command-box/cerebro/cerebro-gps-tv.js. Gravação REAL de 21/06; offline.
// A pergunta de cada bloco: o que a TV mostra no instante t do replay é IGUAL ao que um cérebro alimentado direto
// até t mostraria? e o vídeo cai no segundo certo do arquivo certo?
import { readFileSync, readdirSync } from 'node:fs';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { recorte, medirFrenagem, ANTES_DA_ENTRADA_M } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { TIPO_POR_CURVA } from '../web/command-box/tipos-curva-brasilia.js';
import { CASA_PISTA, lerGravacao } from '../tools/gerar-entradas-pista.mjs';
import { criarReplay, indexarSessao, arquivoDoVideo, listaDeVideos, listaDeGravacoesNuvem, VELOCIDADES } from '../web/command-box/cerebro/cerebro-replay.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const fx = JSON.parse(readFileSync(new URL('../web/command-box/fixtures/replay-hoje-2026-06-21.json', import.meta.url), 'utf8'));
// mesma correção de km/h da TV para a gravação de 21/06 (leitor antigo do RaceBox, 3,6×)
const pts = fx.amostras.filter(a => a.tipo === 'gps').map(a => ({ ...a, kmh: a.kmh / 3.6 }));
const criar = () => criarCerebroGpsTv({ guardarVoltas: true });
const indice = indexarSessao(pts, criar);
const T0 = pts[0].tWall, TFIM = pts[pts.length - 1].tWall;

// "verdade" independente: cérebro novo alimentado direto até x (o que o ao vivo teria mostrado no instante x)
function direto(x) {
  const c = criar();
  for (const p of pts) { if (p.tWall > x) break; c.feedGps(p); }
  return c.snapshot(x);
}
function resumo(s) {
  return { voltas: s.voltas.length, n: s.voltaAtual && s.voltaAtual.n, dec: s.voltaAtual && s.voltaAtual.decorridoS,
    km: s.kmSessao, kmh: s.agora && s.agora.kmh, ultima: s.voltas.length ? s.voltas[s.voltas.length - 1].tempoS : null };
}
const igual = (a, b) => JSON.stringify(resumo(a)) === JSON.stringify(resumo(b));
function emDia(r, max = 400) { let e; for (let i = 0; i < max; i++) { e = r.passo(0); if (e.reconstruindo == null) return e; } return e; }

// ── 1) nome do vídeo do notebook ──
{
  const a = arquivoDoVideo('video-2026-06-21_11-50-43-t1782053443903.webm');
  t('vídeo: -t<ms> do nome vira o início no relógio do GPS', a && a.inicioT === 1782053443903, a);
  t('vídeo: nome sem -t<ms> é recusado (controle)', arquivoDoVideo('video-2026-06-21_11-50-43.webm') === null);
  const l = listaDeVideos({ pasta: 'x', arquivos: [{ nome: 'video-b-t1782053643903.webm', bytes: 1 }, { nome: 'lixo.txt' }, { nome: 'video-a-t1782053443903.webm', bytes: 1 }] });
  t('vídeo: lista do GET /api/gravar em ordem de início, sem o que não é vídeo', l.length === 2 && l[0].inicioT < l[1].inicioT, l);
}

// ── 2) índice: carimbos da volta e dos trechos batem com o tempo que o cérebro já media ──
{
  const vs = indice.voltas;
  t('índice: a gravação de 21/06 tem 2+ voltas fechadas com carimbo', vs.length >= 2, vs.length);
  t('índice: fim − início de cada volta = tempoS da volta (±1 ms)', vs.every(v => Math.abs((v.fimT - v.inicioT) - v.tempoS * 1000) <= 1), vs.map(v => [v.fimT - v.inicioT, v.tempoS]));
  t('índice: a volta seguinte começa onde a anterior fechou', vs.every((v, i) => i === 0 || v.inicioT === vs[i - 1].fimT));
  const comTr = vs.filter(v => v.trechos.length);
  t('índice: trechos da metodologia cobrem a volta inteira, sem buraco', comTr.length >= 1 && comTr.every(v => v.trechos[0].inicioT === v.inicioT
    && v.trechos[v.trechos.length - 1].fimT === v.fimT && v.trechos.every((tr, i) => i === 0 || tr.inicioT === v.trechos[i - 1].fimT)), comTr.length);
  t('índice: trechos com o nome do cadastro', comTr.every(v => v.trechos.every(tr => typeof tr.nome === 'string' && tr.nome.length > 0)));
  // ida e volta pelo cérebro ao vivo: no meio da volta 2, o decorrido que ELE mostra = t − inicioT do índice
  // (o cérebro mede o decorrido até o último ponto do GPS que chegou, não até o instante pedido)
  const v2 = vs[1], x = v2.inicioT + 31234, s = direto(x), ult = pts.filter(p => p.tWall <= x).pop().tWall;
  t('índice × ao vivo: decorrido da volta no cérebro = (último ponto − inicioT) do índice', s.voltaAtual && s.voltaAtual.n === v2.n
    && Math.abs(s.voltaAtual.decorridoS - (ult - v2.inicioT) / 1000) < 0.002, [s.voltaAtual && s.voltaAtual.decorridoS, (ult - v2.inicioT) / 1000]);
  t('índice: abre um pouco antes do carro andar (km/h ≥ 10)', indice.tMovimento > T0 && indice.tMovimento < vs[0].inicioT, [indice.tMovimento - T0]);
  // controle: cérebro SEM o carimbo (versão antiga) → índice vazio e loop da volta recusa
  const semCarimbo = () => { const c = criar(); return { feedGps: p => c.feedGps(p), snapshot: n => { const s = c.snapshot(n); s.voltas = s.voltas.map(v => ({ ...v, inicioT: undefined, fimT: undefined })); return s; } }; };
  const iv = indexarSessao(pts, semCarimbo);
  t('controle: cérebro sem carimbo → índice sem voltas', iv.voltas.length === 0, iv.voltas.length);
  const rv = criarReplay({ pontos: pts, criarCerebro: semCarimbo, indice: iv }); emDia(rv); rv.irPara(vs[1].inicioT + 5000); emDia(rv);
  t('controle: sem carimbo, loop da volta não liga', rv.loopVolta() === false);
}

// ── 3) relógio: tocar, pausar, velocidade, segurar enquanto reconstrói ──
{
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice });
  const e0 = r.estado();
  t('abre parado, 5 s antes do carro andar', !e0.tocando && e0.t === Math.max(T0, indice.tMovimento - 5000), [e0.t - T0]);
  emDia(r);
  r.tocar(); const a = r.estado().t; r.passo(1000);
  t('tocando a 2×: 1 s real anda 2 s da gravação', r.estado().t - a === 2000, r.estado().t - a);
  r.mudarVelocidade(+2);
  t('velocidade: 2× + 2 passos = 8×; não passa de 8×', r.estado().velocidade === 8 && r.mudarVelocidade(+5) === 8 && r.mudarVelocidade(-99) === VELOCIDADES[0]);
  r.mudarVelocidade(+2);   // volta a 1×
  r.pausar(); const b = r.estado().t; r.passo(5000);
  t('pausado: o relógio não anda', r.estado().t === b);
  // volta no tempo: reconstrói em pedaços com o quadro anterior na tela; relógio segura
  r.irPara(indice.voltas[1].inicioT + 20000); emDia(r);
  const tAntes = r.tCerebro(), cAntes = r.cerebro();
  let k = 0; const cpu = () => (k += 1);   // CPU falsa: 1 ms por consulta → ~3 pedaços de 200 pontos por passo
  const r2 = criarReplay({ pontos: pts, criarCerebro: criar, indice, relogioCpu: cpu, orcamentoMs: 3 });
  emDia(r2, 2000); r2.irPara(indice.voltas[1].inicioT + 20000); emDia(r2, 2000);
  const tTela = r2.tCerebro(), cTela = r2.cerebro();
  r2.tocar(); r2.irPara(indice.voltas[0].inicioT + 3000);
  const e1 = r2.passo(1000);
  t('para trás: reconstrução em pedaços (fração entre 0 e 1)', e1.reconstruindo != null && e1.reconstruindo > 0 && e1.reconstruindo < 1, e1.reconstruindo);
  t('para trás: a tela segue no quadro anterior enquanto reconstrói', r2.cerebro() === cTela && r2.tCerebro() === tTela);
  t('para trás: o relógio segura enquanto reconstrói', e1.t === indice.voltas[0].inicioT + 3000, e1.t - indice.voltas[0].inicioT);
  let passos = 1; while (r2.estado().reconstruindo != null && passos < 2000) { r2.passo(0); passos++; }
  t('para trás: reconstrução termina em vários passos (não trava a TV)', passos > 3 && r2.estado().reconstruindo == null, passos);
  const x = r2.estado().t;
  t('para trás: o que a tela mostra = cérebro alimentado direto até t', igual(r2.cerebro().snapshot(r2.tCerebro()), direto(x)), [resumo(r2.cerebro().snapshot(r2.tCerebro())), resumo(direto(x))]);
  t('(o r1 também seguiu em dia)', cAntes && tAntes > 0);
}

// ── 4) pulos: ±5 s, próxima/anterior volta ──
{
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice }); emDia(r);
  const v = indice.voltas;
  t('próxima volta: vai ao início da volta 1', r.proximaVolta() && r.estado().t === v[0].inicioT);
  r.proximaVolta(); emDia(r);
  t('próxima volta de novo: início da volta 2', r.estado().t === v[1].inicioT && r.estado().volta.n === v[1].n, r.estado().volta);
  r.pular(10000); emDia(r);
  t('anterior com 10 s andados: volta ao começo DESTA volta', r.voltaAnterior() && r.estado().t === v[1].inicioT);
  emDia(r);
  t('anterior logo no começo: vai à volta de antes', r.voltaAnterior() && r.estado().t === v[0].inicioT);
  r.pular(-1e12);
  t('pular antes do começo para no começo da gravação', r.estado().t === T0);
  r.pular(1e12); emDia(r);
  t('pular depois do fim para no fim', r.estado().t === TFIM);
  r.tocar(); r.passo(1000);
  t('no fim: para sozinho e marca fim', !r.estado().tocando && r.estado().fim);
  r.tocar();
  t('tocar no fim recomeça do começo do stint', r.estado().t === Math.max(T0, indice.tMovimento - 5000) && r.estado().tocando);
}

// ── 5b) vídeo da NUVEM (transmissão gravada pela Daily — decisão do Flávio 30/10/2026): endereço, duração, buraco ──
{
  const resp = { ok: true, gravacoes: [
    { id: 'g2', inicioMs: T0 + 800000, duracaoS: 100, url: 'https://s3.falso/g2.mp4' },
    { id: 'g1', inicioMs: T0 + 600000, duracaoS: 120, url: 'https://s3.falso/g1.mp4' },
    { id: 'sem-link', inicioMs: T0 + 900000, duracaoS: 50 } ] };
  const nv = listaDeGravacoesNuvem(resp);
  t('nuvem: só gravação com endereço, em ordem de início', nv.map(v => v.nome).join(',') === 'nuvem-g1,nuvem-g2', nv);
  t('controle: resposta vazia/errada = lista vazia', listaDeGravacoesNuvem(null).length === 0 && listaDeGravacoesNuvem({ gravacoes: 'x' }).length === 0);
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice, videos: nv }); emDia(r);
  r.irPara(T0 + 650000); emDia(r);
  let e = r.estado();
  t('nuvem: t na 1ª gravação → endereço da 1ª, segundo 50', e.video && e.video.url === 'https://s3.falso/g1.mp4' && e.video.segundos === 50, e.video);
  r.irPara(T0 + 750000); e = r.estado();
  t('nuvem: depois dos 120 s da 1ª (buraco já conhecido pela duração) → sem vídeo', e.video === null && e.temVideo, e.video);
  r.irPara(T0 + 810000); e = r.estado();
  t('nuvem: t na 2ª gravação → endereço da 2ª, segundo 10', e.video && e.video.url === 'https://s3.falso/g2.mp4' && e.video.segundos === 10, e.video);
  const rn = criarReplay({ pontos: pts, criarCerebro: criar, indice, videos: listaDeVideos(['video-1-t' + (T0 + 600000) + '.webm']) }); emDia(rn);
  rn.irPara(T0 + 650000);
  t('controle: vídeo do notebook continua sem endereço (tela monta /api/gravar/)', rn.estado().video && rn.estado().video.url === null, rn.estado().video);
}

// ── 5) vídeo: arquivo e segundo certos; vídeo manda no relógio; buraco entre arquivos ──
{
  const v1 = { nome: 'video-1-t' + (T0 + 600000) + '.webm' }, v2 = { nome: 'video-2-t' + (T0 + 800000) + '.webm' };
  const videos = listaDeVideos([v2.nome, v1.nome]);
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice, videos }); emDia(r);
  r.irPara(T0 + 650000); emDia(r);
  let e = r.estado();
  t('vídeo: t no 1º arquivo → arquivo 1, segundo 50', e.video && e.video.nome === v1.nome && e.video.segundos === 50, e.video);
  r.irPara(T0 + 812345); e = r.estado();
  t('vídeo: t no 2º arquivo → arquivo 2, segundo 12,345', e.video && e.video.nome === v2.nome && e.video.segundos === 12.345, e.video);
  r.irPara(T0 + 100000); e = r.estado();
  t('vídeo: antes do 1º arquivo → sem vídeo', e.video === null && e.temVideo);
  r.informarDuracaoVideo(v1.nome, 120);
  r.irPara(T0 + 750000);
  t('vídeo: depois do fim do arquivo (buraco) → sem vídeo', r.estado().video === null);
  r.ajustarSincronia(+300); r.irPara(T0 + 650000);
  t('vídeo: ajuste de sincronia +300 ms → vídeo 0,3 s à frente', r.estado().video.segundos === 50.3, r.estado().video);
  t('vídeo: tDoVideo é o inverso (ida e volta)', r.tDoVideo(v1.nome, 50.3) === T0 + 650000);
  r.ajustarSincronia(-300); emDia(r); r.tocar();
  const a = r.estado().t; r.passo(16, { videoT: a + 400 });
  t('vídeo tocando 0,4 s à frente: o dado acompanha o vídeo', r.estado().t === a + 400);
  const b = r.estado().t; r.passo(16, { videoT: b - 300 });
  t('vídeo 0,3 s atrás: o dado espera o vídeo', r.estado().t === b);
  r.passo(100, { videoEsperando: true });
  t('vídeo carregando: o relógio segura', r.estado().t === b);
  r.passo(100, { videoT: b + 60000 });
  t('vídeo muito longe (buscando): vale o relógio (100 ms × 2)', r.estado().t === b + 200, r.estado().t - b);
}

// ── 6) loops: volta, trecho, A–B; reserva assume na hora ──
{
  const v = indice.voltas[1];
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice, volta: v.n });
  let e = r.estado();
  t('&volta=N: abre no início da volta N com loop da volta', e.loop && e.loop.tipo === 'volta' && e.loop.a === v.inicioT && e.loop.b === v.fimT && e.t === v.inicioT, e.loop);
  emDia(r); for (let i = 0; i < 400; i++) r.passo(0);   // tempo para a reserva chegar ao ponto A
  r.irPara(v.fimT - 1000); emDia(r); r.mudarVelocidade(-1); r.tocar();   // 1×
  e = r.passo(1500);
  t('loop da volta: passou do fim → volta ao início da volta', e.t === v.inicioT, e.t - v.inicioT);
  t('loop da volta: reserva pronta assume no mesmo passo (sem reconstruir)', e.reconstruindo == null);
  t('loop da volta: o que a tela mostra no início = cérebro direto até o início', igual(r.cerebro().snapshot(r.tCerebro()), direto(v.inicioT)));
  t('loop da volta: de novo desliga', r.loopVolta() === false && r.estado().loop === null);
  const tr = v.trechos[3]; r.irPara(tr.inicioT + 500); emDia(r);
  t('loop do trecho: liga no trecho em que o carro está, com o nome do cadastro', r.loopTrecho() && r.estado().loop.a === tr.inicioT && r.estado().loop.b === tr.fimT
    && r.estado().loop.rotulo.startsWith(tr.nome), r.estado().loop);
  emDia(r); for (let i = 0; i < 400; i++) r.passo(0);
  r.irPara(tr.fimT - 200); emDia(r); e = r.passo(400);
  t('loop do trecho: no fim do trecho volta à entrada', e.t === tr.inicioT && e.reconstruindo == null, e.t - tr.inicioT);
  r.tirarLoop(); r.pausar(); r.irPara(v.inicioT + 10000); emDia(r);
  t('A–B: 1º toque marca A', r.marcarAB() === 'A' && r.estado().marcaA === v.inicioT + 10000);
  r.tocar(); r.passo(2500); emDia(r);   // 1× (desde o bloco do loop da volta): 2,5 s
  t('A–B: 2º toque marca B e liga o loop', r.estado().velocidade === 1 && r.marcarAB() === 'AB' && r.estado().loop.a === v.inicioT + 10000 && r.estado().loop.b === v.inicioT + 12500, r.estado().loop);
  t('A–B: liga e já volta ao A', r.estado().t === v.inicioT + 10000);
  t('A–B: 3º toque desliga', r.marcarAB() === null && r.estado().loop === null);
  r.irPara(T0 + 1000);
  t('fora de volta (antes da 1ª chegada): loop da volta não liga', r.loopVolta() === false && r.estado().loop === null);
  // ir para FORA do trecho em loop (linha do tempo, próxima volta) desliga o loop; dentro dele, ±5 s e a virada não
  const v1 = indice.voltas[0];
  r.tirarLoop(); r.pausar(); r.irPara(v1.inicioT + 10000); emDia(r); r.loopVolta();
  r.irPara(v1.inicioT + 30000);
  t('loop: ir para DENTRO do trecho mantém o loop', r.estado().loop && r.estado().loop.a === v1.inicioT && r.estado().t === v1.inicioT + 30000);
  r.irPara(v1.fimT - 1000); emDia(r); r.pular(5000); e = r.estado();
  t('loop: +5 s além do fim vai direto ao início do trecho (o loop fica)', e.loop && e.t === v1.inicioT, e.t - v1.inicioT);
  t('loop: próxima volta (fora do trecho) desliga o loop e vai à volta seguinte', r.proximaVolta() && r.estado().loop === null && r.estado().t === v1.fimT
    && r.estado().volta && r.estado().volta.n === v1.n + 1, r.estado());
  r.tirarLoop(); r.irPara(v1.inicioT + 5000); r.loopVolta();
  t('controle do teste: loop ligado antes do clique', r.estado().loop !== null);
  r.irPara(T0 + 1000);
  t('loop: clique na linha do tempo fora do trecho desliga o loop', r.estado().loop === null && r.estado().t === T0 + 1000);
  r.irPara(v1.inicioT + 5000); emDia(r); r.loopVolta();
  t('loop: volta anterior com o carro dentro da volta = recomeça a volta e o loop fica', r.voltaAnterior() && r.estado().loop && r.estado().t === v1.inicioT);
}

// ── 7) stint inteiro tocado do começo ao fim = cérebro direto (nenhum ponto perdido nem repetido) ──
{
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice }); emDia(r);
  r.mudarVelocidade(+2); r.tocar();   // 8×
  let n = 0; while (r.estado().tocando && n < 100000) { r.passo(250); n++; }
  t('stint inteiro tocado = cérebro direto no fim (voltas, tempos, km)', igual(r.cerebro().snapshot(r.tCerebro()), direto(TFIM)), [resumo(r.cerebro().snapshot(r.tCerebro())), resumo(direto(TFIM))]);
}

// ── ERRO 8 (07/11): o loop da curva contém a PISADA no freio ──
// Pista única (Flávio 07/11): a entrada de cada curva fica 25 m antes da freada mais cedo — o replay NÃO tem corte próprio
// de entrada, usa o trecho do cérebro. Prova nas gravações REAIS de 31/10 (fixture volta-sozinha): para cada passagem com
// freada medida (mesma medida da TV: recorte + medirFrenagem), o replay vai ao instante da pisada, liga o loop do trecho
// e o loop tem de ser o DAQUELA curva e começar antes da pisada. Régua da fonte: cadastro = a casa da pista (CASA_PISTA);
// CONTROLE = a versão anterior citada na "origem" da casa tem de deixar alguma pisada fora do loop da curva.
{
  const RAIZ = new URL('../', import.meta.url).pathname;
  const casaJson = JSON.parse(readFileSync(RAIZ + CASA_PISTA, 'utf8'));
  const refCaminho = (String(casaJson.origem || '').match(/versão anterior:\s*(\S+\.json)/) || [])[1];
  const PASTA = RAIZ + 'web/command-box/fixtures/volta-sozinha-2026-10-31/';
  const canais = readdirSync(PASTA).filter(f => f.endsWith('.json.gz')).sort().map(f => lerGravacao(PASTA + f));
  function pisadasNoLoop(cadastro) {
    let medidas = 0; const fora = [], curvas = new Set();
    for (const canal of canais) {
      const criarC = () => criarCerebroGpsTv({ guardarVoltas: true, trechos: cadastro, tipoPorCurva: TIPO_POR_CURVA });
      const c = criarC(); for (const p of canal) c.feedGps(p);
      const S = c.snapshot();
      const idx = indexarSessao(canal, criarC);
      const r = criarReplay({ pontos: canal, criarCerebro: criarC, indice: idx });
      for (const tr of S.trechos.lista.filter(x => x.tipo === 'curva')) {
        for (const v of S.voltas) {
          const rc = recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M);
          const m = rc ? medirFrenagem(rc.pts, rc.dEnt) : null;
          if (!m || !m.ok || !m.freou) continue;
          const q = v.perfil.find(x => x.d >= rc.dEnt + m.inicioFreadaM); if (!q) continue;
          const tP = v.inicioT + Math.round(q.t * 1000);
          medidas++; curvas.add(tr.nome);
          r.tirarLoop(); r.irPara(tP);
          const ligou = r.loopTrecho(), L = r.estado().loop;
          if (!(ligou && L && L.rotulo.startsWith(tr.nome + ' ·') && L.a <= tP && tP < L.b)) {
            fora.push(`${tr.nome} v${v.n}: pisada a ${m.inicioFreadaM} m da entrada; loop ${L ? L.rotulo : 'nenhum'}`);
          }
        }
      }
    }
    return { medidas, fora, curvas };
  }
  const novo = pisadasNoLoop(casaJson.trechos);
  const nCurvasCasa = casaJson.trechos.filter(c => TIPO_POR_CURVA[c.nome] && TIPO_POR_CURVA[c.nome] !== 'SF').length;
  t(`erro 8: em ${novo.medidas} pisadas de 31/10, o loop da curva liga na curva certa e começa antes da pisada`,
    novo.medidas > 0 && novo.fora.length === 0, novo.fora.slice(0, 5));
  t(`erro 8: toda curva de freada da casa tem pisada medida (${novo.curvas.size} de ${nCurvasCasa})`, novo.curvas.size === nCurvasCasa,
    casaJson.trechos.filter(c => TIPO_POR_CURVA[c.nome] !== 'SF' && !novo.curvas.has(c.nome)).map(c => c.nome));
  const antigo = refCaminho ? pisadasNoLoop(JSON.parse(readFileSync(RAIZ + refCaminho, 'utf8')).trechos) : null;
  t(`CONTROLE erro 8: com a versão anterior da pista (${refCaminho}) alguma pisada fica FORA do loop da curva`,
    antigo && antigo.fora.length > 0, antigo ? antigo.fora.length + ' fora de ' + antigo.medidas : 'versão anterior não achada');
}

console.log(`\ntv-replay: ${ok} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
