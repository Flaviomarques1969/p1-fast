// node-smoke-tv-equipamentos.mjs — CATRACA da visão EQUIPAMENTOS da TV do box (Flávio, 21/11/2026: «crie uma aba, seção
// mostrando o status dos equipamentos que temos instalados [...] faça um 3D ultra avançado com o desenho do celta»).
// Casa única do status: web/command-box/cerebro/cerebro-tv-equipamentos.js. Desenho: web/command-box/equipamentos-3d.js
// (Three.js r128 do próprio projeto, vendor/three) + web/command-box/celta-3d.js (o carro feito por código).
// O que esta prova segura:
//  1. os 14 equipamentos na ordem em que ele pediu, e a visão «Equipamentos» (tecla 6) na lista das visões;
//  2. o status sai SÓ do que chegou (sem dado = ninguém «transmitindo»), um caso por fonte (GPS, força G, vídeo, canal);
//  3. a gravação REAL de 31/10 11h19 passada pelo cérebro da TV: GPS e acelerômetro transmitindo com o valor do snapshot,
//     e «sem sinal» quando o dado para; no replay o motor diz que a TV não ouve o canal;
//  4. o carro 3D: monta fora do navegador, sem número inválido, com a lataria virada para FORA (21/11: com as faces para
//     dentro só se via o carro por dentro) e cada ponto de status dentro do carro; perfil = o da FOTO de lado, vigia pintada
//     com o personagem (DECALQUE encaixado pelas duas rodas) e o corpo pintado aparecendo no raio-X (21/11 noite);
//  5. a ligação na página da TV e a regra da arquitetura (o desenho não abre conexão nem faz conta de dado);
//  6. o APP da Apple TV (regra dele de 11/11: vale no navegador E no app): o Celta exportado e as artes da pintura em dia
//     com o celta-3d.js de agora, a porta P1TV.equipamentos do pacote do app = a casa única, e a tela SceneKit ligada.
// Controles: cada regra tem um caso que DEVE reprovar.
import { readFileSync } from 'node:fs';
import { gunzipSync, inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';
const E = await import(process.env.EQUIPAMENTOS ? pathToFileURL(process.env.EQUIPAMENTOS).href : '../web/command-box/cerebro/cerebro-tv-equipamentos.js');
const { EQUIPAMENTOS, ESTADOS, SEM_AMOSTRA_MS, pacoteEquipamentos, criarLeitorEquipamentos } = E;
import { VISOES, visaoDe } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { fail++; console.log('  FALHA', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const fonte = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
const item = (pac, id) => pac.itens.find((i) => i.id === id);
const contar = (pac) => ['ok', 'parado', 'aguardando', 'fora'].map((k) => pac.contagem[k]).join('/');

// ── 1. a lista ──
console.log('1. os 14 equipamentos e o botão da visão');
const PEDIDO = ['suspensao', 'ft470', 'gps', 'camera', 'freio', 'acelerador', 'mistura', 'pneus', 'tanque', 'nano', 'rpm', 'volante', 'cambio', 'acelerometro'];
t('14 equipamentos, na ordem do pedido (suspensão … acelerômetro do RaceBox)', EQUIPAMENTOS.map((e) => e.id).join(',') === PEDIDO.join(','), EQUIPAMENTOS.map((e) => e.id));
t('lista congelada', Object.isFrozen(EQUIPAMENTOS) && EQUIPAMENTOS.every(Object.isFrozen));
t('todo equipamento tem nome, rótulo curto, onde fica e ao menos um ponto no desenho',
  EQUIPAMENTOS.every((e) => e.nome && e.curto && e.onde && Array.isArray(e.onde3d) && e.onde3d.length >= 1 && e.onde3d.every((p) => p.length === 3 && p.every(Number.isFinite))));
t('suspensão e pneus apontam as 4 rodas', ['suspensao', 'pneus'].every((id) => EQUIPAMENTOS.find((e) => e.id === id).onde3d.length === 4));
t('4 estados na ordem da contagem do topo', ESTADOS.map((e) => e.id).join(',') === 'ok,parado,aguardando,fora');
t('visão «Equipamentos» é a 6ª, tecla 6', VISOES[5] && VISOES[5].id === 'equipamentos' && VISOES[5].tecla === '6' && VISOES[5].nome === 'Equipamentos', VISOES[5]);
t('?visao=equipamentos abre a visão', visaoDe('equipamentos') === 'equipamentos');

// ── 2. status por fonte (sem dado fictício) ──
console.log('2. status sai só do que chegou');
const vazio = pacoteEquipamentos({});
t('sem dado nenhum: 0 transmitindo · 0 sem sinal · 9 aguardando · 5 sem leitura', contar(vazio) === '0/0/9/5', vazio.contagem);
const FORA = ['suspensao', 'pneus', 'tanque', 'volante', 'cambio'];
t('sem lugar no canal = «sem leitura no sistema», dizendo o que falta', FORA.every((id) => item(vazio, id).estado === 'fora' && /canal da TV ainda não tem lugar/.test(item(vazio, id).detalhe)));
t('aguardando diz por quê (GPS, RaceBox, FuelTech, câmera)', ['gps', 'acelerometro', 'rpm', 'camera'].every((id) => item(vazio, id).detalhe && item(vazio, id).detalhe.length > 10));
t('nenhum valor inventado sem dado', vazio.itens.every((i) => (i.valores || []).every((v) => v.valor == null)));
// GPS / força G pelo snapshot
const snapOk = { fresco: true, kmSessao: 3.21, agora: { t: 1000, kmh: 132.6, gLong: -0.81, gLat: 0.42, gVert: 0.05, zeroOk: true } };
const pOk = pacoteEquipamentos({ snap: snapOk, agoraMs: 1200 });
t('GPS fresco = transmitindo, com km/h e km da sessão do snapshot', item(pOk, 'gps').estado === 'ok' && item(pOk, 'gps').valores.find((v) => v.chave === 'kmh').valor === 132.6 && item(pOk, 'gps').valores.find((v) => v.chave === 'kmSessao').valor === 3.21);
t('acelerômetro fresco = transmitindo, com frente/trás e lateral', item(pOk, 'acelerometro').estado === 'ok' && item(pOk, 'acelerometro').valores.find((v) => v.chave === 'gLong').valor === -0.81);
t('hora do último ponto vai junto só no GPS e na força G (o desenho anima só quando ela anda)',
  item(pOk, 'gps').tPonto === 1000 && item(pOk, 'acelerometro').tPonto === 1000 && pOk.itens.filter((i) => i.tPonto != null).length === 2);
t('fontes fora do snapshot seguem como estavam (força G não liga o motor)', item(pOk, 'rpm').estado === 'aguardando' && FORA.every((id) => item(pOk, id).estado === 'fora'));
const snapVelho = { fresco: false, kmSessao: 3.21, agora: { t: 1000, kmh: 132.6, gLong: -0.81, gLat: 0.42 } };
const pVelho = pacoteEquipamentos({ snap: snapVelho, agoraMs: 13000 });
t('GPS que parou = «sem sinal há 12 s»', item(pVelho, 'gps').estado === 'parado' && item(pVelho, 'gps').estadoTexto === 'SEM SINAL HÁ 12 s', item(pVelho, 'gps').estadoTexto);
t('controle: snapshot velho NUNCA sai «transmitindo» nem leva a hora do ponto', item(pVelho, 'gps').estado !== 'ok' && item(pVelho, 'acelerometro').estado !== 'ok' && item(pVelho, 'gps').tPonto == null);
const pSemG = pacoteEquipamentos({ snap: { fresco: true, agora: { t: 5, kmh: 80 } }, agoraMs: 5 });
t('GPS sem força G: GPS transmite, acelerômetro aguarda dizendo que falta a força G', item(pSemG, 'gps').estado === 'ok' && item(pSemG, 'acelerometro').estado === 'aguardando' && /sem a força G/.test(item(pSemG, 'acelerometro').detalhe));
const pZero = pacoteEquipamentos({ snap: { fresco: true, agora: { t: 5, kmh: 80, gLong: 0, gLat: 0, zeroOk: false } }, agoraMs: 5 });
t('força G sem o zero tirado no box: transmite, mas avisa', item(pZero, 'acelerometro').estado === 'ok' && /Zero da força G/.test(item(pZero, 'acelerometro').detalhe));
// canal (FuelTech)
const L = criarLeitorEquipamentos();
t('leitor ignora amostra sem chave conhecida', L.amostra({ qualquer: 1 }, 100) === false && L.estado().n === 0);
L.amostra({ rpm: 6120, waterTempC: 91 }, 10_000);
const pRpm = pacoteEquipamentos({ amostras: L.estado(), agoraMs: 10_000 + SEM_AMOSTRA_MS });
t('amostra com rpm há 3 s (limite) = RPM transmitindo com 6120 rpm', item(pRpm, 'rpm').estado === 'ok' && item(pRpm, 'rpm').valores[0].valor === 6120);
t('a mesma amostra acende os sensores da FT470 (água 91 °C)', item(pRpm, 'ft470').estado === 'ok' && item(pRpm, 'ft470').valores.find((v) => v.chave === 'waterTempC').valor === 91);
t('chave que não veio continua aguardando (freio, mistura, Nano)', ['freio', 'mistura', 'nano'].every((id) => item(pRpm, id).estado === 'aguardando'));
const pRpmVelho = pacoteEquipamentos({ amostras: L.estado(), agoraMs: 10_000 + SEM_AMOSTRA_MS + 1 });
t('controle: 1 ms depois do limite = sem sinal («mandou 1 leitura e parou»)', item(pRpmVelho, 'rpm').estado === 'parado' && /Mandou 1 leitura/.test(item(pRpmVelho, 'rpm').detalhe));
L.reiniciar();
t('sessão nova zera o leitor', pacoteEquipamentos({ amostras: L.estado(), agoraMs: 10_000 }).contagem.ok === 0);
// vídeo
const cam = (video, replay) => item(pacoteEquipamentos({ video, replay }), 'camera');
t('vídeo ao vivo = câmera transmitindo', cam({ codigo: 'ao-vivo' }).estado === 'ok');
t('replay com vídeo gravado tocando = câmera transmitindo', cam({ codigo: 'gravado' }, true).estado === 'ok');
t('replay sem vídeo = aguardando («esta gravação não tem vídeo»)', cam({ codigo: 'sem-gravado' }, true).estado === 'aguardando' && /não tem vídeo/.test(cam({ codigo: 'sem-gravado' }, true).detalhe));
t('imagem parou = sem sinal, com o texto do selo do vídeo', cam({ codigo: 'sem-video', texto: 'SEM IMAGEM HÁ 8 s' }).estado === 'parado' && cam({ codigo: 'sem-video', texto: 'SEM IMAGEM HÁ 8 s' }).detalhe === 'Sem imagem há 8 s.');
t('controle: vídeo desconhecido NUNCA vira transmitindo', cam({ codigo: 'xyz' }).estado === 'aguardando' && cam(null).estado === 'aguardando');

// ── 3. gravação real de 31/10 pelo cérebro da TV ──
console.log('3. gravação real de 31/10 11h19 (formato do canal)');
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const canal = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({
  lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
  tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
  ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}),
})).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
t('gravação carregada (mais de 1.000 pontos do RaceBox)', canal.length > 1000, canal.length);
const c = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
let ultimo = null, conferidos = 0, errados = [];
for (const p of canal) {
  if (!c.feedGps(p)) continue;
  ultimo = p;
  if (conferidos < 400) {
    const s = c.snapshot(p.tWall);
    const pac = pacoteEquipamentos({ snap: s, agoraMs: p.tWall });
    const g = item(pac, 'gps'), a = item(pac, 'acelerometro');
    const kmhPac = g.valores.find((v) => v.chave === 'kmh').valor;
    const certo = g.estado === 'ok' && kmhPac === s.agora.kmh && a.estado === 'ok' && a.valores.find((v) => v.chave === 'gLat').valor === s.agora.gLat && g.tPonto === s.agora.t;
    if (!certo && errados.length < 3) errados.push({ t: p.tWall, g: g.estado, a: a.estado, kmhPac, kmhSnap: s.agora.kmh });
    conferidos++;
  }
}
t('400 leituras durante a sessão: GPS e acelerômetro transmitindo, com km/h, força G e hora do ponto iguais ao snapshot', conferidos === 400 && errados.length === 0, errados);
const sFim = c.snapshot(ultimo.tWall);
const pFim = pacoteEquipamentos({ snap: sFim, agoraMs: ultimo.tWall });
t('no último ponto: km/h do GPS = km/h do ponto que o RaceBox mandou (régua de fora do cérebro)', Math.abs(item(pFim, 'gps').valores.find((v) => v.chave === 'kmh').valor - ultimo.kmh) < 0.01, [item(pFim, 'gps').valores[0].valor, ultimo.kmh]);
t('na sessão real só GPS e acelerômetro transmitem (a FuelTech não mandou nada)', pFim.contagem.ok === 2 && ['rpm', 'ft470', 'freio', 'acelerador', 'mistura', 'nano'].every((id) => item(pFim, id).estado === 'aguardando'), pFim.contagem);
const sDepois = c.snapshot(ultimo.tWall + 20_000);
const pDepois = pacoteEquipamentos({ snap: sDepois, agoraMs: ultimo.tWall + 20_000 });
t('20 s depois do último ponto: GPS e acelerômetro «sem sinal», ninguém transmitindo', item(pDepois, 'gps').estado === 'parado' && item(pDepois, 'acelerometro').estado === 'parado' && pDepois.contagem.ok === 0, [item(pDepois, 'gps').estadoTexto, pDepois.contagem]);
const pReplay = pacoteEquipamentos({ snap: sFim, agoraMs: ultimo.tWall, replay: true });
t('replay: o pacote diz que é replay e o motor explica que a TV não ouve o canal', pReplay.replay === true && /No replay a TV não ouve o canal/.test(item(pReplay, 'rpm').detalhe));

// ── 4. o carro 3D ──
console.log('4. o Celta em 3D (fora do navegador)');
const codigo3 = readFileSync(new URL('../vendor/three/three.min.js', import.meta.url), 'utf8');
const mod = { exports: {} }; new Function('exports', 'module', codigo3)(mod.exports, mod);
const THREE = mod.exports;
const sha = (rel) => createHash('sha256').update(readFileSync(new URL('../' + rel, import.meta.url))).digest('hex');
t('Three.js r128 do próprio projeto (sem internet), arquivos conferidos',
  THREE.REVISION === '128' && sha('vendor/three/three.min.js').startsWith('9274bbce') && sha('vendor/three/OrbitControls.js').startsWith('02bb4ade'), THREE.REVISION);
const CELTA = await import(process.env.CELTA ? pathToFileURL(process.env.CELTA).href : '../web/command-box/celta-3d.js');
const geo = CELTA.geometriaCarroceria(THREE);
const pos = geo.attributes.position.array, nor = geo.attributes.normal.array;
let nan = 0; for (const v of pos) if (!Number.isFinite(v)) nan++;
for (const v of nor) if (!Number.isFinite(v)) nan++;
geo.computeBoundingBox();
const bb = geo.boundingBox;
t('lataria sem número inválido', nan === 0, nan);
// 21/11 («silhueta mais adequada à imagem do carro»): a régua é a FOTO de lado (cabeçalho do celta-3d.js, escala pelas
// duas rodas): teto 1,345 m, balanço 0,56 m atrás e 0,73 m na frente do entre-eixos 2,443 m; largura da ficha + alargadores.
const FOTO_LADO = { teto: 1.345, tras: 2.443 / 2 + 0.56, frente: 2.443 / 2 + 0.73 };
const bateFoto = (b) => Math.abs(b.max.y - FOTO_LADO.teto) < 0.02 && Math.abs(-b.min.x - FOTO_LADO.tras) < 0.03
  && Math.abs(b.max.x - FOTO_LADO.frente) < 0.03 && Math.abs((b.max.z - b.min.z) - 1.65) < 0.08;
t('medidas = as da foto de lado: teto 1,345 m, balanço 0,56 m atrás e 0,73 m na frente, largura ≈ 1,65 m', bateFoto(bb),
  { tras: -bb.min.x, frente: bb.max.x, l: bb.max.z - bb.min.z, a: bb.max.y });
t('controle: o desenho de antes da foto (3,78 m de comprimento, teto 1,38 m) REPROVA',
  !bateFoto({ min: { x: -1.85, z: -0.83 }, max: { x: 1.93, y: 1.382, z: 0.83 } }));
// a vigia lateral virou PINTURA (21/11): no carro ela é coberta pelo adesivo do personagem (DECALQUE); a janela da porta segue vidro
const vidrosDoLado = (g, extra = []) => {
  const P = g.attributes.position.array, ix = g.index.array, cs = [...extra];
  for (const gr of g.groups.filter((q) => q.materialIndex === 1)) for (let k = gr.start; k < gr.start + gr.count; k += 3) {
    const c = [0, 1, 2].map((e) => [0, 1, 2].reduce((s, v) => s + P[ix[k + v] * 3 + e], 0) / 3);
    if (Math.abs(c[2]) > 0.45 && c[1] > 0.8) cs.push(c);
  }
  // vigia: entre a coluna C e a coluna B (o vidro traseiro, atrás de −1,50 m, é outro vidro e fica de fora da conta)
  return { vigia: cs.filter((c) => c[0] < -0.53 && c[0] > -1.45).length, porta: cs.filter((c) => c[0] > -0.42).length };
};
const vl = vidrosDoLado(geo);
t('a vigia lateral é pintura (o adesivo do personagem a cobre) e a janela da porta segue vidro', vl.vigia === 0 && vl.porta > 50, vl);
t('controle: um vidro na vigia REPROVA', vidrosDoLado(geo, [[-1.0, 1.0, 0.7]]).vigia > 0);
// DECALQUE: a foto de lado encaixada pelas duas rodas (mesma régua do perfil)
const DEC = CELTA.DECALQUE, MED = CELTA.MEDIDAS;
const jpg = readFileSync(new URL('../web/command-box/' + DEC.foto, import.meta.url));
const tamJpeg = (b) => { for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) return null; const m = b[i + 1], n = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + n; } return null; };
t('a foto do decalque está no projeto, no tamanho em que as rodas foram medidas', String(tamJpeg(jpg)) === String([DEC.larguraFoto, DEC.alturaFoto]), tamJpeg(jpg));
const EE = MED.entreEixos / 2;
const encaixa = (D) => { const e = CELTA.encaixeDaFoto(D), r = e.paraMetros(...D.rodas.tras), f = e.paraMetros(...D.rodas.frente);
  const acima = e.paraMetros(D.rodas.tras[0], D.rodas.tras[1] - 200);   // o que está ACIMA da roda na foto fica acima no carro
  return Math.hypot(r[0] + EE, r[1] - MED.rodaR) < 1e-9 && Math.hypot(f[0] - EE, f[1] - MED.rodaR) < 1e-9 && Math.abs(e.pxPorMetro - 450.5 / 2.443) < 0.5
    && acima[1] > MED.rodaR + 0.9; };
t('o encaixe leva o cubo de cada roda da foto ao lugar dela no desenho (∓entre-eixos/2, rodaR), na escala do perfil (450,5 px = 2,443 m)', encaixa(DEC));
t('controle: rodas trocadas na foto REPROVAM', !encaixa({ ...DEC, rodas: { tras: DEC.rodas.frente, frente: DEC.rodas.tras } }));
const naLateral = (ladoDireito) => {
  const px = (x) => (ladoDireito ? x + 1.95 : 1.95 - x) / 3.9 * 2048, py = (y) => 788 - (y / 1.5) * 788;
  const [a, b, c, d, e, f] = CELTA.matrizFotoNaLateral(px, py);
  const leva = ([u, v]) => [a * u + c * v + e, b * u + d * v + f];
  const r = leva(DEC.rodas.tras), fr = leva(DEC.rodas.frente);
  return Math.hypot(r[0] - px(-EE), r[1] - py(MED.rodaR)) < 1e-6 && Math.hypot(fr[0] - px(EE), fr[1] - py(MED.rodaR)) < 1e-6;
};
t('a foto cai no desenho das DUAS laterais com as rodas no lugar (o lado esquerdo espelhado)', naLateral(true) && naLateral(false));
t('controle: a matriz de um lado usada no outro REPROVA', (() => {
  const pxD = (x) => (x + 1.95) / 3.9 * 2048, pxE = (x) => (1.95 - x) / 3.9 * 2048, py = (y) => 788 - (y / 1.5) * 788;
  const [a, b, , , e] = CELTA.matrizFotoNaLateral(pxD, py); void b;
  return Math.abs(a * DEC.rodas.tras[0] + e - pxE(-EE)) > 100;
})());
// «desenho com o corpo»: o corpo pintado aparece no raio-X (antes 6%, um fantasma que «nem parece o carro»)
const corpoAparece = (r) => r.pintura >= 0.3 && r.pintura < 1;
t('o corpo pintado aparece no raio-X (RAIOX.pintura entre 0,3 e 1)', corpoAparece(CELTA.RAIOX), CELTA.RAIOX.pintura);
t('controle: o raio-X fantasma de antes (pintura 0,06) REPROVA', !corpoAparece({ ...CELTA.RAIOX, pintura: 0.06 }));
// faces para FORA: a normal de cada triângulo aponta para longe do eixo do carro (régua: a própria geometria)
function fracaoParaFora(g) {
  const idx = g.index.array, P = g.attributes.position.array, c0 = { y: 0.75 };
  let fora = 0, n = 0;
  const v = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
  for (let k = 0; k < idx.length; k += 3) {
    const a = v(idx[k]), b = v(idx[k + 1]), cc = v(idx[k + 2]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
    const nx = u[1] * w[2] - u[2] * w[1], ny = u[2] * w[0] - u[0] * w[2], nz = u[0] * w[1] - u[1] * w[0];
    const m = [(a[0] + b[0] + cc[0]) / 3, (a[1] + b[1] + cc[1]) / 3 - c0.y, (a[2] + b[2] + cc[2]) / 3];
    const d = nx * m[0] * 0.15 + ny * m[1] + nz * m[2];   // x pesa menos: o carro é comprido
    if (Math.hypot(nx, ny, nz) < 1e-12) continue;
    n++; if (d > 0) fora++;
  }
  return fora / n;
}
const fora = fracaoParaFora(geo);
t('lataria virada para FORA (≥ 95% dos triângulos; com as faces para dentro só se via o carro por dentro)', fora >= 0.95, +fora.toFixed(3));
const ao = geo.clone(); const ix = ao.index.array.slice(); for (let k = 0; k < ix.length; k += 3) { const s = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = s; } ao.setIndex(Array.from(ix));
t('controle: a mesma lataria com as faces invertidas REPROVA', fracaoParaFora(ao) < 0.05, +fracaoParaFora(ao).toFixed(3));
const carro = CELTA.criarCelta(THREE, { doc: null });
let malhas = 0, nanMalha = 0;
carro.grupo.traverse((o) => { if (o.isMesh) { malhas++; for (const v of o.geometry.attributes.position.array) if (!Number.isFinite(v)) nanMalha++; } });
t('carro inteiro monta fora do navegador (lataria, cabine, motor, suspensão, 4 rodas)', malhas > 100 && nanMalha === 0 && carro.rodas.length === 4, { malhas, nanMalha });
const caixaCarro = new THREE.Box3().setFromObject(carro.grupo).expandByScalar(0.03);
const foraDoCarro = EQUIPAMENTOS.flatMap((e) => e.onde3d.filter((p) => !caixaCarro.containsPoint(new THREE.Vector3(...p))).map((p) => e.id + ':' + p.join(',')));
t('todo ponto de status cai dentro do carro', foraDoCarro.length === 0, foraDoCarro);
t('controle: um ponto 1 m acima do teto cai fora', !caixaCarro.containsPoint(new THREE.Vector3(0, 2.4, 0)));
carro.inclinar(0.05, -0.02); carro.girarRodas(1.5);
t('inclinar mexe só a carroceria; girar mexe as rodas', carro.corpo.rotation.x === 0.05 && carro.corpo.rotation.z === -0.02 && carro.rodas.every((r) => r.gira.rotation.z !== 0) && carro.rodas[0].g.parent === carro.grupo);

// ── 5. ligação na TV e arquitetura ──
console.log('5. ligação na página da TV e regra da arquitetura');
const pagina = fonte('_design-reference/mockup-command-box-vista-piloto.html');
const desenho = fonte('web/command-box/equipamentos-3d.js');
t('a página importa o status da casa única', /import \{ pacoteEquipamentos, criarLeitorEquipamentos \} from '\/web\/command-box\/cerebro\/cerebro-tv-equipamentos\.js'/.test(pagina));
t('as amostras do canal chegam pela MESMA ponte do motor (cloud-bridge onSample)', /leitor\.amostra\(s, Date\.now\(\)\); leitorEq\.amostra\(s, Date\.now\(\)\);/.test(pagina));
t('sessão nova zera o leitor dos equipamentos', /leitorEq\.reiniciar\(\)/.test(pagina));
t('a visão abre o desenho 3D só quando escolhida', /visao === 'equipamentos'/.test(pagina) && /import\('\/web\/command-box\/equipamentos-3d\.js'\)/.test(pagina));
t('o selo AO VIVO/REPLAY encosta na vaga do cabeçalho (como na Frenagem)', /\(visao === 'frenagem' \|\| visao === 'equipamentos'\) \? painel\.querySelector\('\[data-frx="selo-vaga"\]'\)/.test(pagina) && /data-frx="selo-vaga"/.test(desenho));
t('o desenho não abre conexão própria nem usa dado fictício', !/createClient|supabase|preview-local|FAKE_/i.test(desenho) && !/createClient|supabase/i.test(fonte('web/command-box/celta-3d.js')));
const semComentario = (s) => s.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
const fazConta = (s) => /cerebro-tv-equipamentos|SEM_AMOSTRA_MS|pacoteEquipamentos|criarLeitorEquipamentos/.test(semComentario(s));
t('o desenho não faz conta de status (não importa nem refaz o cérebro dos equipamentos)', !fazConta(desenho));
t('controle: o desenho com «import { pacoteEquipamentos } …» REPROVA', fazConta(desenho + "\nimport { pacoteEquipamentos } from './cerebro/cerebro-tv-equipamentos.js';"));
t('a biblioteca 3D vem do próprio projeto (sem endereço de fora)', /'\/vendor\/three\/three\.min\.js'/.test(desenho) && !/https?:\/\/[^'"\s]*three/i.test(desenho));
t('rodas e força G só se mexem quando chega ponto novo (replay pausado = parado)', /const anda = kmh != null && ritmo\.valor > 0/.test(desenho) && /if \(anda\) \{ angRodas/.test(desenho));
{
  // 21/11: na TV 16:9 o palco fica estreito (≈1,5) e o carro passava por baixo das colunas de rótulos — o ângulo abre e mantém a largura
  const D = await import('../web/command-box/equipamentos-3d.js');
  const larguraVista = (asp) => Math.tan((D.anguloCamera(asp) * Math.PI) / 360) * asp;
  const ref = D.DESENHO.aspectoRef, base = Math.tan((D.DESENHO.fov * Math.PI) / 360) * ref;
  t('palco largo (≥ referência) fica no ângulo de sempre', D.anguloCamera(2.38) === D.DESENHO.fov && D.anguloCamera(ref) === D.DESENHO.fov, D.anguloCamera(2.38));
  t('palco estreito (TV 16:9, app) abre o ângulo e vê a MESMA largura que a referência',
    [1.2, 1.45, 1.65, 2.0].every((a) => D.anguloCamera(a) > D.DESENHO.fov && Math.abs(larguraVista(a) - base) < 1e-9), D.anguloCamera(1.45).toFixed(2));
  t('a câmera da web usa o ângulo do formato do palco a cada mudança de tamanho', /cam\.aspect = w \/ h; cam\.fov = anguloCamera\(w \/ h\); cam\.updateProjectionMatrix\(\)/.test(desenho));
  t('controle: ângulo fixo num palco estreito REPROVA (o carro sai da largura)', Math.abs(Math.tan((D.DESENHO.fov * Math.PI) / 360) * 1.45 - base) > 0.1);
}

// ── 6. o app da Apple TV ──
console.log('6. app da Apple TV (Celta exportado, artes, porta do cérebro, tela SceneKit)');
{
  const { montarCelta } = await import('../ios/p1fast-tv/tools/exportar-celta.mjs');
  const { indice, bin } = await montarCelta();
  const gravado = fonte('ios/p1fast-tv/Resources/celta/celta-3d.json');
  const texto = (i) => JSON.stringify(i, null, 1) + '\n';
  t('celta-3d.json do app = o que o exportador monta AGORA da fonte (rode tools/exportar-celta.mjs se falhar)', gravado === texto(indice));
  t('controle: com o celta-3d.js de outra versão, o índice gravado fica velho → REPROVA',
    gravado !== texto({ ...indice, fonte: { ...indice.fonte, 'web/command-box/celta-3d.js': '0'.repeat(64) } }));
  const binGravado = readFileSync(new URL('../ios/p1fast-tv/Resources/celta/celta-3d.bin', import.meta.url));
  const shaBin = createHash('sha256').update(binGravado).digest('hex');
  t('celta-3d.bin do app = o montado agora (bytes e impressão do índice)', binGravado.equals(bin) && shaBin === indice.binario.sha256, { bytes: binGravado.length, sha: shaBin.slice(0, 12) });
  t('o desenho do app tem o carro inteiro: lataria com as 4 pinturas, rodas que giram e as que não, câmeras e cores da web',
    ['pinturaD', 'pinturaE', 'pinturaTras', 'pinturaTopo'].every((m) => indice.partes.some((q) => q.material === m && q.camada === 'lataria'))
    && indice.partes.some((q) => q.grupo === 'rodaGira') && indice.partes.some((q) => q.grupo === 'rodaFixa') && indice.rodas.length === 4
    && indice.vistas.length === 7 && Object.keys(indice.cores).join() === 'ok,parado,aguardando,fora', indice.contagem);
  const tex = JSON.parse(fonte('ios/p1fast-tv/Resources/celta/texturas.json'));
  const shaCelta = sha('web/command-box/celta-3d.js');
  t('as artes da pintura foram gravadas do celta-3d.js de AGORA (rode gravar-texturas-celta.mjs se falhar)', tex.fonte['web/command-box/celta-3d.js'] === shaCelta, shaCelta.slice(0, 12));
  t('controle: artes de outra versão do celta-3d.js REPROVAM', tex.fonte['web/command-box/celta-3d.js'] !== '0'.repeat(64) && '0'.repeat(64) !== shaCelta);
  t('as artes foram gravadas com a foto do decalque de AGORA', tex.fonte['web/command-box/celta-lado-foto.jpg'] === sha('web/command-box/celta-lado-foto.jpg'));
  // o personagem ESTÁ na arte do app: na caixa do rosto/peito quase nada é o verde liso; na porta (controle) tudo é verde liso
  const png = (b) => {
    const W = b.readUInt32BE(16), H = b.readUInt32BE(20), partes = [];
    if (b[24] !== 8 || b[25] !== 6 || b[28] !== 0) return null;              // só RGBA 8 bits sem entrelaçar (o do canvas)
    for (let i = 8; i < b.length;) { const n = b.readUInt32BE(i), tipo = b.toString('ascii', i + 4, i + 8); if (tipo === 'IDAT') partes.push(b.subarray(i + 8, i + 8 + n)); i += 12 + n; }
    const z = inflateSync(Buffer.concat(partes)), L = W * 4, px = Buffer.alloc(L * H);
    for (let y = 0; y < H; y++) {
      const f = z[y * (L + 1)], lin = z.subarray(y * (L + 1) + 1, (y + 1) * (L + 1));
      for (let x = 0; x < L; x++) {
        const a = x >= 4 ? px[y * L + x - 4] : 0, c = y ? px[(y - 1) * L + x] : 0, cc = x >= 4 && y ? px[(y - 1) * L + x - 4] : 0;
        const p = a + c - cc, pa = Math.abs(p - a), pb = Math.abs(p - c), pc = Math.abs(p - cc);
        const pr = [0, a, c, (a + c) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? c : cc][f];
        px[y * L + x] = (lin[x] + pr) & 255;
      }
    }
    return { W, H, px };
  };
  const foraDoVerde = (img, [x0, x1, y0, y1]) => {
    const X = (x) => Math.round(((x + 1.95) / 3.9) * img.W), Y = (y) => Math.round(img.H - (y / 1.5) * img.H);
    const verde = [0x2f, 0x9e, 0x3b]; let fora = 0, n = 0;
    for (let y = Y(y1); y < Y(y0); y++) for (let x = X(x0); x < X(x1); x++) {
      const k = (y * img.W + x) * 4; n++;
      if (Math.abs(img.px[k] - verde[0]) + Math.abs(img.px[k + 1] - verde[1]) + Math.abs(img.px[k + 2] - verde[2]) > 30) fora++;
    }
    return fora / n;
  };
  const artD = png(readFileSync(new URL('../ios/p1fast-tv/Resources/celta/lado-direito.png', import.meta.url)));
  const rosto = artD ? foraDoVerde(artD, [-1.25, -0.85, 0.55, 1.15]) : 0, porta = artD ? foraDoVerde(artD, [0.10, 0.60, 0.20, 0.34]) : 1;
  t('a arte do app leva o personagem da foto na lateral de trás (rosto/peito ≥ 50% fora do verde liso)', rosto >= 0.5, +rosto.toFixed(3));
  t('controle: a porta (sem personagem) é verde liso (≤ 2% fora) — a régua enxerga a diferença', porta <= 0.02, +porta.toFixed(3));
  const faltaArte = indice.texturas.filter((a) => {
    try { const b = readFileSync(new URL('../ios/p1fast-tv/Resources/celta/' + a, import.meta.url)); return !tex.texturas[a] || createHash('sha256').update(b).digest('hex') !== tex.texturas[a].sha256; } catch { return true; }
  });
  t('cada arte que o índice pede existe no app e é a registrada', faltaArte.length === 0, faltaArte);

  // a porta do pacote do app = a casa única (o MESMO pacoteEquipamentos, rodando no pacote empacotado)
  const ctxApp = vm.createContext({});
  vm.runInContext('delete globalThis.console', ctxApp);
  vm.runInContext(fonte('ios/p1fast-tv/Resources/cerebro-tv.js'), ctxApp, { filename: 'cerebro-tv.js' });
  const P = ctxApp.P1TV;
  P.reiniciar();
  P.amostra(JSON.stringify({ rpm: 5200, waterTempC: 91 }), 1000);
  const app = JSON.parse(P.equipamentos(1500, JSON.stringify({ codigo: 'ao-vivo', texto: 'CÂMERA AO VIVO' })));
  const leitor = criarLeitorEquipamentos(); leitor.amostra({ rpm: 5200, waterTempC: 91 }, 1000);
  const ref = pacoteEquipamentos({ snap: null, amostras: leitor.estado(), video: { codigo: 'ao-vivo', texto: 'CÂMERA AO VIVO' }, agoraMs: 1500, replay: false });
  const est = (pac) => pac.itens.map((i) => i.id + ':' + i.estado).join(',');
  t('porta P1TV.equipamentos do app = pacoteEquipamentos da fonte (mesmos 14, mesmos estados)', app.total === 14 && est(app) === est(ref), { app: contar(app), ref: contar(ref) });
  t('no app, RPM e FT470 transmitem com o valor que chegou; câmera ao vivo transmite', item(app, 'rpm').estado === 'ok' && item(app, 'rpm').valores[0].valor === 5200
    && item(app, 'ft470').estado === 'ok' && item(app, 'camera').estado === 'ok');
  const tarde = JSON.parse(P.equipamentos(1000 + SEM_AMOSTRA_MS + 2000, 'null'));
  t('controle: sem amostra nova o app diz SEM SINAL e, sem vídeo, a câmera não transmite', item(tarde, 'rpm').estado === 'parado' && item(tarde, 'camera').estado !== 'ok', contar(tarde));

  const tela = fonte('ios/p1fast-tv/Sources/TelaEquipamentos.swift'), modelo = fonte('ios/p1fast-tv/Sources/ModeloTV.swift');
  const projeto = fonte('ios/p1fast-tv/project.yml'), visoes = fonte('ios/p1fast-tv/Sources/TelaVisoes.swift');
  t('o app abre a visão (TelaVisoes) e leva o Celta como pasta (project.yml)', /case "equipamentos": TelaEquipamentos\(pacote: modelo\.equipamentos\)/.test(visoes)
    && /- path: Resources\/celta\n\s+type: folder/.test(projeto));
  t('o modelo pede a visão ao cérebro ao vivo E no replay', /c\.equipamentos\(agoraMs:/.test(modelo) && /visao == "equipamentos" && \(n % 2 == 0 \|\| pedirVisaoJa\)/.test(modelo)
    && /if let e = t\.equipamentos/.test(modelo));
  const semCom = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  const telaFazConta = (s) => /SEM_AMOSTRA|CanalAoVivo|Supabase|estadoDasChaves|"TRANSMITINDO"/.test(semCom(s));
  t('a tela do app só desenha: lê câmeras e cores do índice exportado, não abre canal nem faz conta de status',
    /ind\.vistas/.test(tela) && /ind\.cores\[/.test(tela) && !telaFazConta(tela));
  t('controle: a tela com uma conta de status própria REPROVA', telaFazConta(tela + '\nlet x = SEM_AMOSTRA_MS'));
  const anguloApp = (s) => /cam\.fieldOfView = CGFloat\(ind\.desenho\.fov\)/.test(s) && /ref = ind\.desenho\.aspectoRef/.test(s)
    && /let alvo = a >= ref \? fov : 2 \* atan\(tan\(fov \* \.pi \/ 360\) \* \(ref \/ a\)\) \* 180 \/ \.pi/.test(s);
  t('o app usa o mesmo ângulo da web (fov e aspectoRef do índice exportado, mesma conta)', anguloApp(tela)
    && indice.desenho.fov === 30 && indice.desenho.aspectoRef > 2, indice.desenho);
  t('controle: o app com ângulo fixo REPROVA', !anguloApp(tela.replace('cam.fieldOfView = CGFloat(ind.desenho.fov)', 'cam.fieldOfView = 30')));
  const temBloom = (s) => [...semCom(s).matchAll(/bloomIntensity\s*=\s*([0-9.]+)/g)].some((m) => parseFloat(m[1]) > 0);
  t('o app não liga bloom (a web não tem; lavava o amarelo e inflava o halo)', !temBloom(tela));
  t('controle: bloom 0,35 REPROVA', temBloom(tela + '\n        cam.bloomIntensity = 0.35'));
  // 21/11, cores do app × web (foto do simulador): a web decodifica a arte da pintura como sRGB (pow 2.2) e usa limão/verde LINEARES,
  // e acaba com a ACES do three r128. Tomar a arte ou a cor de vértice como linear deixava o carro pastel/creme.
  t('a arte da pintura é decodificada como sRGB no app (a web faz pow(cLado, 2.2))', /pow\(cLado, vec3\(2\.2\)\)/.test(fonte('web/command-box/celta-3d.js'))
    && /m\.pintura == true \? Self\.imagemSrgb\(t\) : Self\.imagemLinear\(t\)/.test(tela));
  {
    const F = new Float32Array(bin.buffer, bin.byteOffset, indice.binario.floats);
    const lin = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    const L = lin(CELTA.COR.limao), V = lin(CELTA.COR.verde);
    const cores = indice.partes.filter((q) => q.cor != null).flatMap((q) => Array.from({ length: q.vertices }, (_, k) => [0, 1, 2].map((j) => F[q.cor + k * 3 + j])));
    const dentro = (cs) => cs.length > 0 && cs.every((c) => c.every((x, j) => x >= Math.min(L[j], V[j]) - 1e-3 && x <= Math.max(L[j], V[j]) + 1e-3))
      && cs.some((c) => c.every((x, j) => Math.abs(x - L[j]) < 1e-3));
    t('cor de vértice do teto/frente gravada LINEAR (entre limão e verde lineares, como corTopo/corTras da web)', dentro(cores), cores.length + ' vértices');
    const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
    t('controle: a mesma cor gravada em sRGB REPROVA', !dentro(cores.map((c) => c.map(srgb))));
  }
  const tres = fonte('vendor/three/three.min.js');
  const constantes = ['0.0245786', '0.000090537', '0.983729', '0.4329510', '0.238081', '0.59719, 0.07600, 0.02840', '0.35458, 0.90834, 0.13383',
    '0.04823, 0.01566, 0.83777', '1.60475, -0.10208, -0.00327', '-0.53108, 1.10813, -0.07276', '-0.07367, -0.00605, 1.07602'];
  const exposicaoWeb = (desenho.match(/toneMappingExposure = ([0-9.]+)/) || [])[1];
  const curvaApp = (s) => constantes.every((k) => s.includes(k)) && s.includes('* (' + exposicaoWeb + ' / 0.6)') && /cam\.wantsHDR = false/.test(s)
    && (s.match(/Self\.comCurva\(/g) || []).length >= 5;
  t('o app acaba a cor com a MESMA curva da web (ACES do three r128, mesma exposição), material a material, sem o HDR do SceneKit',
    /ACESFilmicToneMapping/.test(desenho) && constantes.every((k) => tres.replace(/\\[nt]/g, ' ').replace(/\s+/g, ' ').includes(k)) && curvaApp(tela), 'exposição ' + exposicaoWeb);
  t('controle: o app sem a curva (ou com o HDR do SceneKit) REPROVA', !curvaApp(tela.replace(/Self\.comCurva\(/g, '(')) && !curvaApp(tela.replace('cam.wantsHDR = false', 'cam.wantsHDR = true')));
  t('o piso do palco é desenhado antes da sombra e não some atrás dela', /deco\.renderingOrder = -10/.test(tela) && /w: 18, h: 18, profundidade: false/.test(tela));
  t('no app as rodas e a força G também só andam quando chega ponto novo', /let anda = kmh != nil && ritmo\.valor > 0/.test(tela) && /if anda, let kmh \{/.test(tela));
}

// ── 7. raio-X sempre, lugar do sensor, posições ajustáveis e a «inteligência» (pedido 21/11) ──
console.log('7. raio-X sempre, alvos dos sensores, posições ajustadas (fonte única) e frase/ordem do cérebro');
{
  const D = await import('../web/command-box/equipamentos-3d.js');
  // (a) o carro é SEMPRE raio-X: sem botão Raio-X nas camadas, sem estado opaco
  const semCamadaRx = (cs) => !cs.some((c) => /raio/i.test(c.id + ' ' + c.nome));
  const rxFixo = (s) => /celta\.raioX\(1\);/.test(s) && !/celta\.raioX\((?!1\))/.test(semComentario(s)) && !/raioXPedido|querRx/.test(semComentario(s));
  t('web: sem a camada «Raio-X» e o carro preso em raio-X (celta.raioX(1), sem caminho para o opaco)', semCamadaRx(D.CAMADAS) && rxFixo(desenho), D.CAMADAS.map((c) => c.id));
  t('controle: camada Raio-X de volta ou celta.raioX(0) REPROVA', !semCamadaRx([...D.CAMADAS, { id: 'raioX', nome: 'Raio-X' }]) && !rxFixo(desenho + '\n  celta.raioX(0);'));
  const R = CELTA.RAIOX;
  const carroRx = CELTA.criarCelta(THREE, { doc: null });
  carroRx.raioX(1);
  const M = carroRx.materiais;
  const rxAplicado = (m) => m.pintura.transparent && Math.abs(m.pintura.opacity - R.pintura) < 1e-9 && m.pintura.depthWrite === false
    && Math.abs(m.vidro.opacity - R.vidro) < 1e-9 && Math.abs(m.escuro.opacity - R.escuro) < 1e-9 && m.casca.uniforms.f.value === 1;
  t('celta.raioX(1) deixa a lataria só contorno com os valores de RAIOX (pintura, vidro, escuro, casca acesa)', rxAplicado(M), { pintura: M.pintura.opacity, casca: M.casca.uniforms.f.value });
  carroRx.raioX(0);
  t('controle: celta.raioX(0) (carro opaco) REPROVA', !rxAplicado(M));
  const ind = JSON.parse(fonte('ios/p1fast-tv/Resources/celta/celta-3d.json'));
  t('o índice do app leva o MESMO RAIOX da web (fonte única)', JSON.stringify(ind.raioX) === JSON.stringify(R), ind.raioX);
  t('controle: RAIOX diferente no índice REPROVA', JSON.stringify({ ...ind.raioX, pintura: 1 }) !== JSON.stringify(R));

  // (b) posições ajustadas: uma régua só (layoutValido), usada pela TV, pelo servidor DEV e espelhada no app
  const bom = { pontos: { gps: [[1.9, 0.5, 0.15]] }, placas: { ft470: [0.2, 1.4, -1.1] }, em: '2026-11-21T19:00:00Z' };
  t('layoutValido aceita o formato certo e o layout vazio', !!D.layoutValido(bom) && !!D.layoutValido({ pontos: {}, placas: {}, em: null }));
  const ruins = [
    { pontos: { gps: [[9, 0, 0]] }, placas: {} },                 // fora do carro (> 6 m)
    { pontos: { gps: [[NaN, 0, 0]] }, placas: {} },
    { pontos: { gps: [] }, placas: {} },                          // ponto sem coordenada
    { pontos: {}, placas: { 'x"><script>': [0, 0, 0] } },         // nome que não é id
    { pontos: {}, placas: { gps: [0, 0] } },
    { pontos: {}, placas: Object.fromEntries(Array.from({ length: 61 }, (_, i) => ['p' + i, [0, 0, 0]])) },
    { pontos: [], placas: {} }, null, 'texto',
  ];
  t('controle: 9 layouts fora do formato REPROVAM (fora do carro, NaN, vazio, nome estranho, 2 eixos, 61 itens, lista, nulo, texto)',
    ruins.every((j) => D.layoutValido(j) === null), ruins.map((j) => D.layoutValido(j) === null));
  t('o layout gravado (web/command-box/layout-equipamentos.json) está no formato', !!D.layoutValido(JSON.parse(fonte('web/command-box/layout-equipamentos.json'))));
  const servidor = fonte('.claude-exec/obra-replay-tv-20261030/servidor-replay.mjs');
  const rotaUsaRegua = (s) => /import \{ layoutValido as layoutEquipamentosValido \} from '\.\.\/\.\.\/web\/command-box\/equipamentos-3d\.js'/.test(s)
    && /p === '\/api\/layout-equipamentos' && req\.method === 'POST'/.test(s) && /j = layoutEquipamentosValido\(JSON\.parse\(corpo\)\)/.test(s)
    && /if \(!j\) \{ res\.writeHead\(400/.test(s) && /'web\/command-box\/layout-equipamentos\.json'/.test(s);
  t('o servidor DEV grava o layout pela MESMA régua da TV (recusa 400 fora do formato)', rotaUsaRegua(servidor));
  t('controle: rota com régua própria REPROVA', !rotaUsaRegua(servidor.replace('j = layoutEquipamentosValido(JSON.parse(corpo))', 'j = JSON.parse(corpo)')));
  t('a TV lê o layout da fonte única e guarda pela rota do servidor', /LAY_API = '\/api\/layout-equipamentos'/.test(desenho) && /'\/web\/command-box\/layout-equipamentos\.json'/.test(desenho) && /layoutValido\(j\)/.test(desenho));
  const tela = fonte('ios/p1fast-tv/Sources/TelaEquipamentos.swift'), projeto = fonte('ios/p1fast-tv/project.yml');
  const pbx = fonte('ios/p1fast-tv/p1fast-tv.xcodeproj/project.pbxproj');
  const appLeLayout = (tl, py) => /- path: \.\.\/\.\.\/web\/command-box\/layout-equipamentos\.json\n\s+buildPhase: resources/.test(py)
    && /forResource: "layout-equipamentos", withExtension: "json"/.test(tl) && /abs\(\$0\) <= 6/.test(tl) && /\$0\.count <= 8/.test(tl)
    && /layout\?\.placas\[id\]/.test(tl) && /layout\?\.pontos\[it\.id\]/.test(tl);
  t('o app leva o MESMO arquivo de layout (project.yml) e usa placas e pontos dele, com os limites da régua da web', appLeLayout(tela, projeto));
  t('controle: app sem o recurso do layout REPROVA', !appLeLayout(tela, projeto.replace('../../web/command-box/layout-equipamentos.json', 'Resources/outro.json')));
  const pbxCompleto = (s) => ['TelaEquipamentos.swift', 'layout-equipamentos.json', 'celta'].every((k) => s.includes(k));
  t('o projeto do Xcode gravado tem a tela, o Celta e o layout (o pbxproj já ficou sem eles: rodar xcodegen)', pbxCompleto(pbx));
  t('controle: pbxproj sem a tela REPROVA', !pbxCompleto(pbx.replaceAll('TelaEquipamentos.swift', 'X.swift')));

  // (c) app: raio-X antes do 1º desenho e pela opacidade do nó (21/11: SCNMaterial.transparency mudada no quadro não pegou)
  const rxApp = (s) => /irVista\("3d", imediato: true\)\n[^\n]*\n\s+raioXAtual = 1\n\s+aplicarRaioX\(1\)/.test(s)
    && /for n in nosPorMaterial\[nome\] \?\? \[\] \{ n\.opacity = /.test(s) && !/m\.transparency = lerp\(/.test(s)
    && /guard let r = indice\?\.raioX/.test(s) && /Self\.materialCasca\(ind\.raioX\)/.test(s);
  t('app: raio-X na montagem (antes do 1º desenho), pela opacidade do nó, valores do índice e casca da própria lataria', rxApp(tela));
  t('controle: o raio-X pela transparência do material (o que saiu opaco) REPROVA', !rxApp(tela.replace('{ n.opacity = ', '{ m.transparency = lerp(1, 0); n.opacity = ')));

  // (d) o lugar do sensor: um alvo por ponto, na cor do status, ligado à placa
  t('web: alvo por ponto (.eq-mk) com a cor do status e linha até a placa', /g\.setAttribute\('class', 'eq-mk'\)/.test(desenho) && /'eq-mk est-' \+ it\.estado/.test(desenho)
    && /\.eq-mk\.est-ok\{color:#6BCF6B;\}/.test(desenho) && /\.eq-mk\.est-parado\{color:#FFB347;\}/.test(desenho));
  t('app: alvo por ponto (AlvoSensor) com o estado do item', /AlvoSensor\(estado: it\.estado, sel: d\.sel == it\.id, k: k\)/.test(tela) && /struct AlvoSensor: View/.test(tela));

  // (e) a «inteligência»: o cérebro diz o que importa (frase) e quem pede o olhar primeiro (ordem); web e app só mostram
  const ORD = E.ORDEM_ATENCAO, rank = Object.fromEntries(ORD.map((e, i) => [e, i]));
  const ordemCerta = (pac) => Array.isArray(pac.ordem) && pac.ordem.length === pac.itens.length && new Set(pac.ordem).size === pac.itens.length
    && pac.ordem.every((id, i) => { if (!i) return true; const a = item(pac, pac.ordem[i - 1]), b = item(pac, id);
      return rank[a.estado] < rank[b.estado] || (rank[a.estado] === rank[b.estado] && PEDIDO.indexOf(a.id) < PEDIDO.indexOf(b.id)); });
  const parouRpm = pRpmVelho;
  t('ordem de atenção: quem PAROU vem primeiro, depois transmitindo, aguardando e sem leitura; dentro do grupo, a ordem do pedido',
    ORD.join() === 'parado,ok,aguardando,fora' && [vazio, pOk, parouRpm, pFim, pDepois].every(ordemCerta) && item(parouRpm, parouRpm.ordem[0]).estado === 'parado' && parouRpm.contagem.parado >= 1, parouRpm.ordem.slice(0, 3));
  t('controle: a lista na ordem do pedido (sem atenção) REPROVA quando algo parou', !ordemCerta({ ...parouRpm, ordem: parouRpm.itens.map((i) => i.id) }));
  const resumoCerto = (pac) => {
    const c = pac.contagem, r = pac.resumo; if (!r || !r.texto) return false;
    if (c.parado > 0) return r.nivel === 'atencao' && pac.itens.filter((i) => i.estado === 'parado').every((i) => r.texto.includes(i.curto)) && /parou|pararam/.test(r.texto);
    if (c.ok > 0) return r.nivel === 'bom' && r.texto.includes(String(c.ok));
    return r.nivel === 'fraco' && /^Nada transmitindo/.test(r.texto);
  };
  t('frase do que importa: parou = «Atenção: … parou»; transmitindo = quantos; nada = «Nada transmitindo»',
    [vazio, pOk, parouRpm, pFim, pDepois, pReplay].every(resumoCerto) && /^Atenção: .+ (parou|pararam) de transmitir\.$/.test(parouRpm.resumo.texto) && /gravação/.test(pacoteEquipamentos({ replay: true }).resumo.texto),
    { vazio: vazio.resumo.texto, parou: parouRpm.resumo.texto, ok: pOk.resumo.texto });
  t('controle: a frase de «nada transmitindo» com um equipamento parado REPROVA', !resumoCerto({ ...parouRpm, resumo: vazio.resumo }));
  t('web e app mostram a frase e a ordem do cérebro (não fazem a conta)', /const rs = pac\.resumo/.test(desenho) && /pac\.ordem \|\|/.test(desenho)
    && /p\.resumo\?\.texto/.test(tela) && /p\.ordem \?\? p\.itens\.map/.test(tela) && /let ordem: \[String\]\?/.test(fonte('ios/p1fast-tv/Sources/Cerebro.swift')));
  const ctx = vm.createContext({});
  vm.runInContext('delete globalThis.console', ctx);
  vm.runInContext(fonte('ios/p1fast-tv/Resources/cerebro-tv.js'), ctx, { filename: 'cerebro-tv.js' });
  ctx.P1TV.reiniciar(); ctx.P1TV.amostra(JSON.stringify({ rpm: 5200 }), 1000);
  const appTarde = JSON.parse(ctx.P1TV.equipamentos(1000 + SEM_AMOSTRA_MS + 2000, 'null'));
  const lt = criarLeitorEquipamentos(); lt.amostra({ rpm: 5200 }, 1000);
  const refTarde = pacoteEquipamentos({ amostras: lt.estado(), agoraMs: 1000 + SEM_AMOSTRA_MS + 2000 });
  t('o cérebro empacotado no app devolve a MESMA ordem e frase da fonte (rode o empacotador se falhar)',
    JSON.stringify([appTarde.ordem, appTarde.resumo]) === JSON.stringify([refTarde.ordem, refTarde.resumo]) && appTarde.resumo.nivel === 'atencao', appTarde.resumo);
}

console.log(`\n${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
console.log(fail ? 'RESULTADO: REPROVADO' : 'RESULTADO: APROVADO');
process.exit(fail ? 1 : 0);
