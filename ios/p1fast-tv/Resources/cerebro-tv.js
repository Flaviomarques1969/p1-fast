// GERADO por ios/p1fast-tv/tools/empacotar-cerebro.mjs — NÃO EDITAR À MÃO.
// impressao-da-fonte: 1abb2643350703f0
// fontes (55): ios/p1fast-tv/tools/entrada-cerebro.js, ios/p1fast-tv/tools/replay-do-app.js, src/domain/geo.js, src/domain/velocidade.js, web/cockpit/arquivo-sessoes.js, web/cockpit/catalogo-treinos.js, web/cockpit/cockpit-state.js, web/cockpit/geo.js, web/cockpit/gps-fonte-unica.js, web/cockpit/historico-velocidades.js, web/cockpit/mensagens-pedagogicas.js, web/cockpit/pista-brasilia-commandbox.js, web/cockpit/pista-oficial-brasilia.js, web/cockpit/supabase-config.js, web/cockpit/trecho-detector.js, web/cockpit/treino-stint.js, web/cockpit/velocidade.js, web/command-box/cerebro/barra-freada.js, web/command-box/cerebro/cambio-reducoes.js, web/command-box/cerebro/catalogo-replay.js, web/command-box/cerebro/cerebro-curva-inteira.js, web/command-box/cerebro/cerebro-curva-play.js, web/command-box/cerebro/cerebro-freadas.js, web/command-box/cerebro/cerebro-frenagem-custo.js, web/command-box/cerebro/cerebro-frenagem-trecho.js, web/command-box/cerebro/cerebro-gps-tv.js, web/command-box/cerebro/cerebro-pagina-volta.js, web/command-box/cerebro/cerebro-replay.js, web/command-box/cerebro/cerebro-tv-blocos-gps.js, web/command-box/cerebro/cerebro-tv-equipamentos.js, web/command-box/cerebro/cerebro-tv-sinal.js, web/command-box/cerebro/cerebro-tv-visoes.js, web/command-box/cerebro/chegada-gps.js, web/command-box/cerebro/comparacao-replay.js, web/command-box/cerebro/delta-trecho-historico.js, web/command-box/cerebro/freadas-mapa.js, web/command-box/cerebro/frenagem-outras-sessoes.js, web/command-box/cerebro/hora-do-gps.js, web/command-box/cerebro/lado-do-g.js, web/command-box/cerebro/motor-faixas.js, web/command-box/cerebro/ponto-escolhido.js, web/command-box/cerebro/ponto-recente.js, web/command-box/cerebro/traseira-giro.js, web/command-box/cerebro/trecho-dourado.js, web/command-box/cerebro/trechos-volta.js, web/command-box/cerebro/troca-marcha-g.js, web/command-box/cerebro/velocidades-extremas.js, web/command-box/cerebro/volta-sozinha.js, web/command-box/pista-cb-polyline.js, web/command-box/placas-equipamentos.js, web/command-box/replay-escolha.js, web/command-box/replay-tv.js, web/command-box/tipos-curva-brasilia.js, web/command-box/trechos-brasilia.js, web/command-box/video-tv.js
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // web/cockpit/supabase-config.js
  var SUPABASE_URL, SUPABASE_ANON_KEY;
  var init_supabase_config = __esm({
    "web/cockpit/supabase-config.js"() {
      SUPABASE_URL = "https://fvhwltzhytpnhlqbttmd.supabase.co";
      SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2aHdsdHpoeXRwbmhscWJ0dG1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4MTExNDAsImV4cCI6MjA5MzM4NzE0MH0._ZpxksUnuVFhLzCB5x7bBiZ_VLQQR5cH4A1T-0-mvrA";
    }
  });

  // web/cockpit/arquivo-sessoes.js
  var arquivo_sessoes_exports = {};
  __export(arquivo_sessoes_exports, {
    PARTES_POR_PEDIDO: () => PARTES_POR_PEDIDO,
    baixarSessao: () => baixarSessao,
    default: () => arquivo_sessoes_default,
    listarSessoes: () => listarSessoes
  });
  function cabecalhos(chave) {
    return { apikey: chave, Authorization: "Bearer " + chave, Accept: "application/json" };
  }
  async function pedir(base, chave, caminho, f) {
    const r = await f(base + "/rest/v1/" + caminho, { headers: cabecalhos(chave) });
    if (!r.ok) throw new Error("arquivo da nuvem respondeu " + r.status);
    return r.json();
  }
  async function listarSessoes(o = {}) {
    const base = o.url || SUPABASE_URL, chave = o.chave || SUPABASE_ANON_KEY, f = o.fetch || fetch;
    const limite = o.limite || 60;
    const linhas = await pedir(
      base,
      chave,
      "sessao_dumps?parte=eq.0&select=sessao_id,criado_em,total,sessao_meta&order=criado_em.desc&limit=" + limite,
      f
    );
    return linhas.map((l) => {
      const m = l.sessao_meta || {};
      return {
        sessaoId: l.sessao_id,
        criadoEm: l.criado_em,
        partes: l.total,
        nGps: typeof m.n_gps === "number" ? m.n_gps : null,
        inicioT: typeof m.started_at === "number" ? m.started_at : null,
        fimT: typeof m.t_fim_wall === "number" ? m.t_fim_wall : null
      };
    });
  }
  async function baixarSessao(sessaoId, o = {}) {
    const base = o.url || SUPABASE_URL, chave = o.chave || SUPABASE_ANON_KEY, f = o.fetch || fetch;
    const id = encodeURIComponent(sessaoId);
    const meta = await pedir(base, chave, "sessao_dumps?sessao_id=eq." + id + "&parte=eq.0&select=total", f);
    if (!meta.length) throw new Error("sessão não encontrada no arquivo");
    const total = meta[0].total;
    const linhas = [];
    let recebidas = 0;
    for (let de = 1; de < total; de += PARTES_POR_PEDIDO) {
      const ate = Math.min(total - 1, de + PARTES_POR_PEDIDO - 1);
      const bloco = await pedir(base, chave, "sessao_dumps?sessao_id=eq." + id + "&parte=gte." + de + "&parte=lte." + ate + "&select=parte,amostras&order=parte", f);
      for (const b of bloco) {
        recebidas++;
        for (const a of b.amostras || []) linhas.push(a);
      }
      if (o.aoProgresso) o.aoProgresso(ate, total - 1);
    }
    if (recebidas !== total - 1) throw new Error("sessão incompleta no arquivo: " + recebidas + " de " + (total - 1) + " blocos");
    return linhas;
  }
  var PARTES_POR_PEDIDO, arquivo_sessoes_default;
  var init_arquivo_sessoes = __esm({
    "web/cockpit/arquivo-sessoes.js"() {
      init_supabase_config();
      PARTES_POR_PEDIDO = 20;
      arquivo_sessoes_default = { listarSessoes, baixarSessao };
    }
  });

  // src/domain/geo.js
  var R_TERRA_M = 6378137;
  var D2R = Math.PI / 180;
  var M_POR_GRAU_LAT = 110540;
  function mPorGrauLng(lat) {
    return 111320 * Math.cos(lat * D2R);
  }
  function distanciaPontos(a, b) {
    const x = (b.lng - a.lng) * D2R * Math.cos((a.lat + b.lat) / 2 * D2R);
    const y = (b.lat - a.lat) * D2R;
    return Math.hypot(x, y) * R_TERRA_M;
  }
  function sideOfLine(p, a, b) {
    return (b.lng - a.lng) * (p.lat - a.lat) - (b.lat - a.lat) * (p.lng - a.lng);
  }
  function caminhoCruzaLinha(p0, p1, a, b) {
    const kLat = M_POR_GRAU_LAT;
    const kLng = mPorGrauLng(a.lat);
    const X = (q) => (q.lng - a.lng) * kLng;
    const Y = (q) => (q.lat - a.lat) * kLat;
    const r = { x: X(p1) - X(p0), y: Y(p1) - Y(p0) };
    const d = { x: X(b), y: Y(b) };
    const den = r.x * d.y - r.y * d.x;
    if (Math.abs(den) < 1e-9) return false;
    const qp = { x: -X(p0), y: -Y(p0) };
    const v = (qp.x * d.y - qp.y * d.x) / den;
    const u = (qp.x * r.y - qp.y * r.x) / den;
    return v >= 0 && v <= 1 && u >= -0.5 && u <= 1.5;
  }

  // web/command-box/cerebro/chegada-gps.js
  var DEBOUNCE_MS = 5e3;
  function criarDetectorChegada(marco, onChegada = () => {
  }) {
    if (!marco || !marco.a_gps || !marco.b_gps) {
      throw new Error("criarDetectorChegada: marco { a_gps, b_gps } obrigatório");
    }
    const a = marco.a_gps, b = marco.b_gps;
    let lastSide = null, lastPos = null, lastCrossT = -Infinity, voltas = 0;
    function ingestGps(sample) {
      if (!sample || typeof sample.lat !== "number" || typeof sample.lng !== "number") return;
      const t = typeof sample.t === "number" ? sample.t : null;
      const side = sideOfLine(sample, a, b);
      if (lastSide != null && Math.sign(side) !== Math.sign(lastSide) && lastPos && caminhoCruzaLinha(lastPos, sample, a, b) && (t == null || t - lastCrossT > DEBOUNCE_MS)) {
        if (t != null) lastCrossT = t;
        voltas++;
        try {
          onChegada({ t, voltaN: voltas });
        } catch (e) {
        }
      }
      lastSide = side;
      lastPos = { lat: sample.lat, lng: sample.lng };
    }
    return { ingestGps, getVoltas: () => voltas };
  }

  // web/cockpit/pista-oficial-brasilia.js
  var LAT0 = -15.775052602468472;
  var LNG0 = -47.89942302308552;
  var K_LAT = 110540;
  var K_LNG = 107127.29439406893;
  var ESPELHADO = true;
  var T_RE = 0.5907778659589077;
  var T_IM = -6123065980062232e-20;
  var C_RE = 418.7324422244304;
  var C_IM = 366.02935043692474;
  function geoParaDesenho(lat, lng) {
    const zx = (lng - LNG0) * K_LNG;
    let zy = (lat - LAT0) * K_LAT;
    if (ESPELHADO) zy = -zy;
    return { x: T_RE * zx - T_IM * zy + C_RE, y: T_RE * zy + T_IM * zx + C_IM };
  }

  // web/cockpit/pista-brasilia-commandbox.js
  var SCALE = 1.0715743273003722;
  var R = [[-0.9278403673171279, 0.3729775499635563], [-0.3729775499635563, -0.9278403673171279]];
  var TX = 688.4092206734772;
  var TY = 1070.002725037379;
  function geoParaCommandBox(lat, lng) {
    const d = geoParaDesenho(lat, lng);
    return { x: SCALE * (R[0][0] * d.x + R[0][1] * d.y) + TX, y: SCALE * (R[1][0] * d.x + R[1][1] * d.y) + TY };
  }

  // web/command-box/pista-cb-polyline.js
  var POLILINHA = [[418.64, 705.61], [415.47, 705.43], [412.32, 705.33], [409.15, 705.31], [405.97, 705.19], [402.82, 705.08], [399.66, 704.97], [396.49, 704.79], [393.31, 704.69], [390.17, 704.63], [387, 704.51], [383.84, 704.41], [380.65, 704.31], [377.51, 704.23], [374.34, 704.11], [371.18, 704.09], [368, 703.99], [364.83, 703.91], [361.69, 703.84], [358.52, 703.64], [355.36, 703.67], [352.17, 703.58], [349.01, 703.49], [345.87, 703.31], [342.7, 703.22], [339.54, 703.22], [336.35, 703.13], [333.21, 703.07], [330.04, 702.99], [326.88, 702.91], [323.69, 702.83], [320.55, 702.73], [317.38, 702.64], [314.22, 702.55], [311.03, 702.53], [307.89, 702.6], [304.72, 702.64], [301.55, 702.74], [298.39, 702.79], [295.22, 702.86], [292.03, 702.9], [288.89, 702.95], [285.74, 702.99], [282.58, 703.06], [279.41, 703.08], [276.26, 703.12], [273.1, 703.17], [269.93, 703.21], [266.78, 703.24], [263.63, 703.22], [260.47, 703.33], [257.31, 703.41], [254.15, 703.49], [251, 703.5], [247.84, 703.59], [244.66, 703.68], [241.48, 703.71], [238.28, 703.8], [235.09, 703.74], [231.88, 703.66], [228.61, 703.66], [225.35, 703.48], [222.08, 703.2], [218.86, 702.65], [215.61, 702.12], [212.31, 701.51], [209.01, 700.8], [205.8, 699.76], [202.58, 698.51], [199.35, 697.23], [196.27, 695.75], [193.49, 693.69], [190.65, 691.71], [187.59, 690.03], [184.84, 687.63], [182.36, 685.2], [179.99, 682.64], [178.07, 679.76], [175.79, 676.91], [173.89, 674.01], [172.11, 671], [170.51, 667.88], [169.2, 664.69], [168.38, 661.13], [167.73, 657.69], [167.25, 654.27], [166.92, 650.89], [166.69, 647.36], [166.58, 643.99], [166.61, 640.63], [166.72, 637.32], [166.91, 634.05], [167.29, 630.68], [167.73, 627.47], [168.35, 624.31], [168.96, 621.14], [169.63, 617.99], [171.23, 614.99], [171.63, 611.85], [172.09, 608.72], [172.59, 605.57], [173.06, 602.43], [173.56, 599.33], [174.09, 596.22], [174.64, 593.09], [174.52, 589.88], [175.71, 586.87], [176.23, 583.76], [176.8, 580.65], [177.33, 577.52], [177.9, 574.4], [178.38, 571.28], [178.57, 568.11], [179.48, 565.05], [180.1, 561.94], [180.22, 558.75], [180.77, 555.63], [181.8, 552.59], [182.33, 549.46], [182.9, 546.35], [183.54, 543.24], [183.33, 539.99], [184.68, 537.01], [185.28, 533.9], [184.85, 530.6], [185.3, 527.47], [185.91, 524.35], [187.86, 521.51], [187.29, 518.16], [187.99, 515.07], [188.71, 511.99], [190.68, 509.17], [190.22, 505.82], [191.03, 502.76], [191.83, 499.69], [192.62, 496.63], [193.45, 493.57], [194.28, 490.51], [195.11, 487.45], [195.95, 484.4], [196.78, 481.34], [197.63, 478.3], [198.54, 475.26], [199.42, 472.22], [200.31, 469.19], [201.18, 466.14], [202.08, 463.1], [202.98, 460.07], [203.84, 457.02], [204.78, 454], [205.69, 450.97], [206.57, 447.93], [207.5, 444.9], [208.42, 441.88], [209.39, 438.86], [210.38, 435.85], [211.32, 432.83], [212.21, 429.8], [213.19, 426.79], [214.11, 423.76], [215.05, 420.74], [216.05, 417.74], [216.97, 414.71], [217.97, 411.71], [218.88, 408.69], [219.86, 405.67], [220.82, 402.66], [221.78, 399.65], [222.72, 396.61], [223.65, 393.6], [224.6, 390.58], [225.53, 387.56], [226.49, 384.54], [227.46, 381.53], [228.42, 378.51], [229.35, 375.49], [230.3, 372.48], [231.24, 369.44], [232.19, 366.43], [233.14, 363.42], [234.1, 360.39], [235.07, 357.37], [235.93, 354.33], [236.99, 351.34], [237.93, 348.31], [238.69, 345.24], [239.84, 342.27], [240.8, 339.25], [241.75, 336.23], [242.69, 333.19], [243.62, 330.15], [244.57, 327.14], [245.55, 324.13], [246.45, 321.09], [247.38, 318.07], [248.34, 315.05], [249.25, 312.02], [250.2, 309], [251.13, 305.98], [252.06, 302.94], [253, 299.93], [253.93, 296.9], [254.88, 293.89], [255.83, 290.87], [256.76, 287.83], [257.71, 284.84], [258.63, 281.81], [259.52, 278.78], [260.51, 275.76], [261.46, 272.74], [262.35, 269.7], [263.18, 266.64], [263.96, 263.55], [264.76, 260.49], [265.53, 257.42], [266.33, 254.35], [267.11, 251.29], [267.87, 248.21], [268.64, 245.14], [269.4, 242.06], [270.21, 238.98], [271.04, 235.92], [271.82, 232.85], [272.61, 229.79], [273.36, 226.73], [274.16, 223.66], [274.93, 220.6], [275.71, 217.54], [276.53, 214.48], [277.32, 211.41], [278.08, 208.35], [278.81, 205.29], [279.66, 202.25], [280.46, 199.19], [281.29, 196.14], [282.08, 193.08], [282.91, 190.02], [283.77, 186.96], [284.6, 183.88], [285.52, 180.81], [286.63, 177.8], [287.84, 174.82], [289.25, 171.9], [290.81, 169.06], [292.37, 166.2], [294.45, 163.67], [296.57, 161.08], [298.8, 158.65], [301.23, 156.4], [303.96, 154.39], [306.87, 152.72], [309.92, 151.17], [312.99, 149.86], [316.35, 149.21], [319.65, 148.86], [322.94, 148.77], [326.23, 148.93], [329.46, 149.23], [332.64, 149.74], [335.77, 150.43], [338.84, 151.3], [341.83, 152.36], [344.75, 153.6], [347.6, 154.99], [350.38, 156.44], [353.1, 157.99], [355.74, 159.6], [358.33, 161.34], [360.89, 163.1], [363.35, 164.97], [365.76, 166.91], [368.12, 168.94], [370.41, 171.04], [372.61, 173.2], [374.9, 175.16], [377.18, 177.23], [379.4, 179.3], [381.55, 181.4], [383.68, 183.63], [385.76, 185.87], [387.77, 188.17], [389.76, 190.43], [391.78, 192.8], [393.68, 195.22], [395.63, 197.58], [397.47, 200.04], [399.39, 202.47], [401.33, 204.88], [403.25, 207.3], [405.16, 209.74], [407.12, 212.22], [409, 214.72], [410.9, 217.21], [412.7, 219.77], [414.57, 222.32], [416.78, 224.65], [418.39, 227.38], [420.36, 229.86], [422.35, 232.43], [424.3, 234.89], [426.31, 237.41], [428.35, 239.92], [430.35, 242.36], [432.43, 244.89], [434.45, 247.27], [436.56, 249.74], [438.65, 252.23], [440.8, 254.67], [442.87, 257.05], [445.08, 259.5], [447.31, 261.92], [449.49, 264.27], [451.74, 266.67], [453.98, 269.03], [456.39, 271.4], [458.73, 273.65], [461.2, 275.96], [463.66, 278.22], [466.11, 280.43], [468.79, 282.36], [471.19, 284.72], [473.77, 286.76], [476.47, 288.81], [479.17, 290.77], [481.87, 292.68], [484.66, 294.56], [487.46, 296.38], [490.29, 298.15], [493.2, 300.14], [496.2, 301.54], [499.11, 303.13], [502.1, 304.68], [505.1, 306.14], [508.14, 307.57], [511.2, 308.95], [514.28, 310.24], [517.35, 311.45], [520.52, 312.62], [523.65, 313.74], [526.84, 314.78], [529.96, 315.81], [533.24, 316.67], [536.4, 317.67], [539.62, 318.36], [542.78, 319.32], [546.06, 320.1], [549.28, 320.79], [552.53, 321.43], [555.7, 322.01], [558.95, 322.55], [562.14, 323.04], [565.41, 323.55], [568.54, 324.03], [571.67, 324.5], [574.92, 325.01], [578.07, 325.43], [581.18, 325.97], [584.31, 326.49], [587.45, 326.86], [590.6, 327.25], [593.67, 327.65], [596.74, 328.02], [599.89, 328.41], [602.91, 328.77], [605.98, 329.16], [609.06, 329.58], [612.06, 330.02], [615.12, 330.57], [618.03, 331.04], [621.07, 331.56], [624.08, 332.1], [627.07, 332.7], [629.9, 333.34], [632.94, 333.89], [635.81, 334.55], [638.77, 335.21], [641.59, 335.97], [644.35, 336.78], [647.23, 337.69], [649.98, 338.72], [652.75, 339.81], [655.43, 341.1], [658.08, 342.46], [660.6, 343.78], [663.14, 345.35], [665.62, 347.12], [667.91, 349.06], [670.25, 350.87], [672.25, 353.18], [674.26, 355.49], [676.26, 357.85], [678.09, 360.45], [679.5, 363.28], [681.09, 366.14], [682.14, 369.22], [683.21, 372.36], [683.95, 375.69], [684.65, 379.06], [684.77, 382.5], [684.76, 386.06], [684.52, 389.56], [683.89, 393.05], [683.11, 396.69], [682.2, 400.29], [680.62, 403.47], [679.08, 406.78], [677.03, 410.06], [674.98, 413.24], [672.64, 416.05], [669.82, 418.97], [667.08, 421.46], [664.25, 423.96], [660.76, 426.14], [657.49, 428.07], [654.03, 429.63], [650.44, 431.05], [646.37, 432.28], [642.61, 432.74], [638.86, 432.85], [634.79, 433.05], [631.07, 432.55], [627.4, 432.07], [623.83, 431.52], [620.26, 430.66], [616.71, 429.51], [613.41, 428.29], [610.18, 426.92], [607.05, 425.39], [604.05, 423.82], [601.16, 422.09], [598.25, 420.42], [595.38, 418.72], [592.67, 416.8], [589.92, 415.18], [587.03, 413.62], [584.25, 412.08], [581.39, 410.64], [578.61, 409.15], [575.78, 407.75], [572.94, 406.28], [570.11, 404.86], [567.27, 403.53], [564.4, 402.18], [561.55, 400.85], [558.74, 399.53], [555.98, 398.06], [553.1, 396.76], [550.26, 395.42], [547.46, 394.07], [544.62, 392.77], [541.73, 391.56], [538.91, 390.29], [536, 389.24], [533.1, 388.07], [530.21, 386.93], [527.44, 385.5], [524.39, 384.81], [521.51, 383.66], [518.69, 382.3], [515.6, 381.76], [512.67, 380.74], [509.71, 379.84], [506.7, 379.1], [503.69, 378.22], [500.7, 377.5], [497.65, 376.81], [494.63, 376.11], [491.58, 375.57], [488.52, 374.94], [485.46, 374.47], [482.39, 374.03], [479.3, 373.67], [476.19, 373.36], [473.06, 373.13], [469.98, 372.92], [466.85, 372.67], [463.75, 372.56], [460.64, 372.43], [457.5, 372.33], [454.41, 372.35], [451.27, 372.47], [448.15, 372.61], [445.07, 372.79], [441.97, 373.03], [438.83, 373.24], [435.73, 373.46], [432.66, 373.75], [429.57, 374.09], [426.48, 374.47], [423.43, 374.89], [420.34, 375.46], [417.3, 376.08], [414.24, 376.65], [411.19, 377.2], [408.11, 377.77], [405.08, 378.41], [402.04, 379.05], [399, 379.68], [395.95, 380.38], [392.91, 381.12], [389.9, 381.91], [386.87, 382.69], [383.85, 383.47], [380.8, 384.29], [377.79, 385.11], [374.77, 385.91], [371.76, 386.78], [368.72, 387.62], [365.73, 388.49], [362.69, 389.36], [359.67, 390.23], [356.66, 391.1], [353.62, 391.96], [350.61, 392.88], [347.62, 393.79], [344.66, 394.83], [341.66, 395.82], [338.74, 396.92], [335.81, 398.08], [332.96, 399.33], [330.07, 400.55], [327.24, 401.88], [324.41, 403.22], [321.65, 404.63], [318.9, 406.1], [316.18, 407.65], [313.51, 409.22], [310.87, 410.92], [308.28, 412.64], [305.72, 414.4], [303.2, 416.21], [300.73, 418.1], [298.27, 419.99], [295.85, 421.96], [293.48, 423.97], [291.16, 426.04], [288.89, 428.16], [286.67, 430.32], [284.52, 432.58], [282.39, 434.86], [280.29, 437.16], [278.29, 439.55], [276.31, 441.99], [274.44, 444.51], [272.58, 447.01], [270.82, 449.61], [269.07, 452.21], [267.45, 454.89], [265.9, 457.62], [264.42, 460.39], [262.98, 463.18], [261.58, 465.99], [260.07, 468.74], [258.64, 471.56], [257.12, 474.33], [255.76, 477.17], [254.35, 479.99], [252.99, 482.84], [251.65, 485.7], [250.35, 488.58], [249.06, 491.46], [247.82, 494.36], [246.55, 497.26], [245.23, 500.14], [244.07, 503.09], [242.63, 505.95], [241.74, 509], [240.59, 511.98], [239.43, 514.98], [238.23, 518], [237.01, 521.03], [235.8, 524.12], [234.53, 527.24], [233.23, 530.47], [232.18, 533.68], [231.09, 537.02], [230.11, 540.37], [229.4, 543.77], [228.8, 547.48], [228.62, 551.04], [228.55, 554.61], [228.83, 558.24], [229.52, 562.11], [230.47, 565.77], [231.86, 569.17], [234.13, 572.61], [236.55, 575.57], [239.09, 578.32], [241.94, 581.11], [244.8, 583.37], [247.79, 585.4], [250.92, 587.25], [254.08, 589], [257.29, 590.3], [260.48, 591.54], [263.7, 592.64], [267.02, 593.39], [270.23, 594.15], [273.43, 594.82], [276.63, 595.36], [279.81, 595.87], [282.98, 596.35], [286.04, 597.04], [289.05, 597.92], [292.05, 598.8], [295.07, 599.67], [298.08, 600.49], [301.12, 601.36], [304.14, 602.25], [307.17, 603.15], [310.18, 604.04], [313.22, 604.96], [316.24, 605.89], [319.18, 607.15], [322.29, 607.76], [325.25, 608.95], [328.35, 609.59], [331.31, 610.76], [334.42, 611.48], [337.45, 612.38], [340.46, 613.38], [343.48, 614.37], [346.51, 615.3], [349.55, 616.18], [352.57, 617.11], [355.62, 618.02], [358.64, 618.95], [361.62, 620.03], [364.68, 620.85], [367.66, 621.92], [370.71, 622.79], [373.71, 623.82], [376.74, 624.73], [379.75, 625.7], [382.78, 626.65], [385.8, 627.61], [388.81, 628.56], [391.83, 629.52], [394.84, 630.5], [397.85, 631.49], [400.87, 632.4], [403.89, 633.35], [406.9, 634.34], [409.9, 635.36], [412.91, 636.36], [415.91, 637.38], [418.93, 638.33], [421.93, 639.34], [424.93, 640.36], [427.9, 641.45], [430.9, 642.47], [433.91, 643.47], [436.94, 644.39], [439.93, 645.45], [442.95, 646.37], [445.94, 647.42], [448.95, 648.41], [451.96, 649.39], [454.87, 650.73], [457.84, 651.83], [460.78, 653.04], [463.71, 654.23], [466.68, 655.41], [469.61, 656.66], [472.54, 657.92], [475.48, 659.11], [478.42, 660.4], [481.36, 661.67], [484.27, 662.89], [487.2, 664.21], [490.18, 665.56], [493.14, 666.9], [496.09, 668.25], [499.02, 669.74], [501.98, 671.13], [505.13, 672.49], [508.19, 673.85], [511.36, 675.03], [514.65, 676.01], [517.97, 676.96], [521.37, 677.55], [524.82, 677.68], [528.48, 677.57], [532.27, 677.22], [535.75, 676.6], [539.31, 675.71], [543.08, 674.26], [546.38, 672.52], [549.4, 670.36], [552.41, 667.84], [554.96, 665.24], [557.07, 662.13], [558.79, 659.02], [560.2, 655.94], [560.75, 652.42], [561.41, 649.4], [561.8, 646.41], [562.59, 643.9], [561.66, 640.69], [562.13, 638.04], [561.76, 635.55], [560.96, 632.88], [560.44, 630.19], [560.07, 627.91], [559.07, 625.51], [558.24, 623], [557.54, 620.77], [556.44, 618.39], [555.23, 616.05], [553.94, 613.75], [552.54, 611.43], [551.19, 609.46], [549.8, 607.15], [548.54, 604.68], [547.24, 602.29], [545.79, 599.89], [544.1, 597.57], [542.35, 595.15], [540.65, 592.91], [538.89, 590.61], [537.04, 588.25], [535.27, 585.72], [533.25, 583.49], [531.35, 581.14], [529.37, 578.78], [527.34, 576.4], [525.32, 574.08], [523.25, 571.72], [521.18, 569.5], [519.06, 567.26], [516.96, 564.97], [514.85, 562.71], [512.68, 560.57], [510.61, 558.37], [508.37, 556.24], [506.19, 554.14], [503.93, 552.08], [501.72, 550.15], [499.38, 548.15], [497.05, 546.29], [494.59, 544.63], [492.15, 542.79], [489.69, 541.01], [487.12, 539.46], [484.63, 537.79], [481.99, 536.28], [479.38, 534.83], [476.65, 533.52], [473.9, 532.16], [471.07, 530.9], [468.17, 529.89], [465.25, 528.84], [462.27, 527.91], [459.25, 527.19], [456.23, 526.34], [453.13, 525.86], [450, 525.47], [446.87, 525.66], [443.7, 525.03], [440.57, 525.6], [437.42, 525.72], [434.27, 525.92], [431.12, 526.26], [427.97, 526.66], [424.66, 526.39], [421.5, 526.94], [418.58, 528.34], [415.45, 528.94], [412.34, 529.69], [409.27, 530.53], [406.22, 531.44], [403.17, 532.38], [400.14, 533.36], [397.13, 534.4], [394.13, 535.45], [391.16, 536.5], [388.25, 537.79], [385.34, 539.05], [382.47, 540.34], [379.52, 541.5], [376.57, 542.61], [373.62, 543.69], [370.64, 544.67], [367.67, 545.71], [364.68, 546.69], [361.71, 547.72], [358.72, 548.66], [355.7, 549.52], [352.66, 550.34], [349.63, 551.16], [346.55, 551.85], [343.45, 552.56], [340.32, 553.31], [337.15, 553.98], [333.9, 554.54], [330.55, 555.03], [327.17, 555.36], [323.73, 555.48], [320.24, 555.42], [316.76, 555.12], [313.06, 554.42], [309.56, 553.45], [305.91, 552.11], [302.58, 550.53], [299.23, 548.66], [295.98, 546.03], [293.24, 543.48], [290.63, 540.12], [288.34, 536.84], [286.41, 533.09], [285.06, 529.34], [284.07, 525.16], [283.57, 521.22], [283.51, 516.97], [283.56, 513.03], [284.27, 508.87], [285.22, 505.16], [286.44, 501.57], [289.4, 498.35], [291.29, 495.18], [293.92, 492.57], [296.99, 490.23], [299.79, 488.01], [302.83, 486.23], [305.89, 484.46], [309.06, 483.09], [311.9, 481.46], [314.66, 479.82], [317.43, 478.23], [320.27, 476.79], [323.21, 475.55], [326.13, 474.35], [328.92, 472.9], [331.88, 471.82], [334.95, 471.02], [337.94, 470.04], [340.99, 469.24], [344.04, 468.5], [347.09, 467.74], [350.13, 466.91], [353.18, 466.21], [356.24, 465.49], [359.28, 464.72], [362.36, 463.96], [365.4, 463.26], [368.47, 462.5], [371.51, 461.68], [374.6, 460.9], [377.66, 460.1], [380.69, 459.28], [383.77, 458.43], [386.78, 457.56], [389.82, 456.67], [392.92, 455.83], [395.96, 454.99], [399.01, 454.13], [402.07, 453.28], [405.06, 452.36], [408.07, 451.47], [411.13, 450.57], [414.19, 449.68], [417.18, 448.79], [420.22, 447.97], [423.2, 446.98], [426.22, 446.1], [429.28, 445.24], [432.3, 444.45], [435.34, 443.73], [438.32, 442.91], [441.36, 442.2], [444.41, 441.7], [447.46, 440.99], [450.45, 440.42], [453.52, 440.03], [456.61, 439.61], [459.63, 439.25], [462.68, 438.87], [465.71, 438.65], [468.78, 438.47], [471.79, 438.26], [474.86, 438.18], [477.82, 438.11], [480.78, 438.1], [483.74, 438.31], [486.74, 438.42], [489.73, 438.66], [492.66, 438.92], [495.64, 439.22], [498.6, 439.71], [501.51, 440.03], [504.46, 440.49], [507.28, 441.27], [510.23, 441.72], [513.09, 442.64], [515.96, 443.06], [518.77, 443.98], [521.69, 444.79], [524.57, 445.67], [527.38, 446.69], [530.27, 447.59], [533.11, 448.63], [535.92, 449.8], [538.71, 450.97], [541.51, 452.16], [544.32, 453.48], [547.05, 454.77], [549.78, 456.05], [552.61, 457.48], [555.46, 458.63], [558.2, 459.95], [561.11, 461.05], [563.79, 462.5], [566.54, 463.8], [569.3, 465.15], [572.15, 466.4], [574.85, 467.88], [577.64, 469.18], [580.42, 470.58], [583.14, 471.9], [585.94, 473.31], [588.67, 474.62], [591.38, 476.03], [594.15, 477.42], [596.9, 478.84], [599.57, 480.07], [602.3, 481.41], [605.02, 482.84], [607.71, 484.21], [610.26, 485.56], [612.9, 487.1], [615.47, 488.66], [618, 490.36], [620.27, 492.23], [622.48, 494.13], [624.53, 496.35], [626.49, 498.61], [628.1, 501.06], [629.55, 503.71], [630.94, 506.4], [632.08, 509.28], [632.92, 512.28], [632.97, 515.37], [632.8, 518.48], [632.23, 521.5], [631.98, 524.6], [631.22, 527.63], [629.54, 530.44], [629.3, 533.54], [628.15, 536.47], [626.76, 539.36], [625.3, 542.16], [623.24, 544.83], [620.73, 547.37], [618.28, 550.17], [617.92, 553.41], [616.74, 556.46], [615.63, 559.72], [614.57, 563.02], [613.71, 566.32], [614.17, 569.84], [613.54, 573.35], [613.15, 576.8], [612.93, 580.23], [612.84, 583.62], [612.9, 587.06], [613.17, 590.49], [613.62, 593.95], [613.98, 597.2], [614.52, 600.44], [615.18, 603.7], [616.01, 606.86], [616.81, 609.94], [617.35, 612.94], [618.03, 616.09], [618.89, 619.09], [619.51, 622.1], [620.09, 624.97], [620.79, 627.93], [621.58, 630.85], [622.24, 633.76], [622.78, 636.74], [623.26, 639.71], [623.65, 642.71], [624, 645.62], [624.26, 648.7], [624.41, 651.78], [624.39, 654.87], [624.13, 657.98], [623.86, 661.09], [623.31, 664.21], [622.55, 667.29], [621.69, 670.38], [620.67, 673.44], [619.52, 676.48], [617.61, 679.07], [615.46, 681.5], [613.49, 684.02], [611.28, 686.33], [608.74, 688.3], [606.54, 690.6], [604, 692.52], [601.43, 694.37], [598.79, 696.11], [596.08, 697.73], [593.2, 699.05], [590.39, 700.46], [587.53, 701.73], [584.61, 702.86], [581.64, 703.87], [578.64, 704.78], [575.64, 705.69], [572.53, 706.11], [569.52, 707.03], [566.39, 707.21], [563.35, 708.06], [560.23, 708.48], [557.1, 708.76], [553.96, 708.9], [550.84, 709.34], [547.7, 709.62], [544.55, 709.86], [541.39, 709.96], [538.23, 710.05], [535.07, 710.06], [531.91, 709.63], [528.75, 709.89], [525.59, 709.74], [522.43, 709.56], [519.27, 709.38], [516.1, 709.26], [512.94, 709.12], [509.78, 708.97], [506.62, 708.81], [503.46, 708.66], [500.29, 708.5], [497.13, 708.35], [493.97, 708.2], [490.8, 708.04], [487.64, 707.91], [484.48, 707.79], [481.31, 707.69], [478.14, 707.59], [474.98, 707.56], [471.82, 707.44], [468.65, 707.33], [465.48, 707.24], [462.32, 707.15], [459.15, 707.02], [455.98, 706.93], [452.82, 706.8], [449.66, 706.67], [446.49, 706.54], [443.33, 706.42], [440.16, 706.28], [437, 706.17], [433.84, 706.06], [430.67, 705.98], [427.51, 705.86], [424.33, 705.73], [418.64, 705.61]];
  var _cum = [0];
  for (let i = 1; i < POLILINHA.length; i++) {
    _cum.push(_cum[i - 1] + Math.hypot(POLILINHA[i][0] - POLILINHA[i - 1][0], POLILINHA[i][1] - POLILINHA[i - 1][1]));
  }
  var COMPRIMENTO = _cum[_cum.length - 1] || 1;
  function fracDe(x, y) {
    let m = Infinity, best = 0;
    for (let i = 1; i < POLILINHA.length; i++) {
      const a = POLILINHA[i - 1], b = POLILINHA[i];
      const vx = b[0] - a[0], vy = b[1] - a[1], wx = x - a[0], wy = y - a[1];
      const sq = vx * vx + vy * vy || 1;
      let t = (wx * vx + wy * vy) / sq;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const dx = a[0] + t * vx - x, dy = a[1] + t * vy - y, d = dx * dx + dy * dy;
      if (d < m) {
        m = d;
        best = _cum[i - 1] + t * Math.hypot(vx, vy);
      }
    }
    return best / COMPRIMENTO;
  }

  // web/cockpit/gps-fonte-unica.js
  function pontoGpsAceito(p) {
    if (!p || typeof p !== "object") return false;
    const src = typeof p.source === "string" ? p.source.trim().toLowerCase() : "";
    return !src.startsWith("iphone");
  }
  function pontosDoGps(payload) {
    if (!payload || typeof payload !== "object") return [];
    const out = [];
    if (Array.isArray(payload.lote)) {
      for (const p of payload.lote) if (pontoGpsAceito(p)) out.push(p);
    }
    let topo = payload;
    if ("lote" in payload) {
      topo = { ...payload };
      delete topo.lote;
    }
    if (pontoGpsAceito(topo)) out.push(topo);
    return out;
  }
  var REPETIDO_JANELA_MS = 15e3;
  function criarFiltroRepetidos({ janelaMs = REPETIDO_JANELA_MS } = {}) {
    const ultimo = /* @__PURE__ */ new Map();
    return function novo2(p) {
      const tw = p && typeof p.tWall === "number" && isFinite(p.tWall) ? p.tWall : null;
      if (tw == null) return true;
      const chave = String(p.source || p.fonte || "");
      const u = ultimo.get(chave);
      if (u != null && tw <= u && u - tw <= janelaMs) return false;
      ultimo.set(chave, tw);
      return true;
    };
  }

  // web/command-box/cerebro/troca-marcha-g.js
  var G_ANTES_MIN = 0.08;
  var KMH_MIN = 12;
  var QUEDA_FRAC = 0.35;
  var VOLTA_FRAC = 0.6;
  var BURACO_MIN_S = 0.12;
  var BURACO_MAX_S = 0.8;
  var JANELA_ANTES = 8;
  var PROCURA_VOLTA = 20;
  var PULO_DEPOIS = 10;
  var ATRASO = PROCURA_VOLTA + 5;
  function criarDetectorTrocaMarcha() {
    let base = 0;
    let pts = [];
    let proximo = 10;
    const gCurto = (i) => {
      let s = 0, n = 0;
      for (let k = i - 1; k <= i + 1; k++) {
        const p = pts[k - base];
        if (p) {
          s += p.g;
          n++;
        }
      }
      return s / n;
    };
    function examinar() {
      const saidas = [];
      const fim = base + pts.length;
      while (proximo < fim - ATRASO) {
        const i = proximo;
        let antes = 0;
        for (let k = i - JANELA_ANTES; k < i; k++) antes += gCurto(k);
        antes /= JANELA_ANTES;
        const p = pts[i - base];
        if (antes > G_ANTES_MIN && p.kmh > KMH_MIN && gCurto(i) < antes * QUEDA_FRAC) {
          let k = null;
          for (let j = i + 1; j < Math.min(fim, i + PROCURA_VOLTA); j++) if (gCurto(j) > antes * VOLTA_FRAC) {
            k = j;
            break;
          }
          if (k != null) {
            const buracoS = (pts[k - base].t - p.t) / 1e3;
            if (buracoS >= BURACO_MIN_S && buracoS <= BURACO_MAX_S) {
              saidas.push({
                ...p.extra,
                t: p.t,
                kmh: Math.round(p.kmh * 10) / 10,
                gAntes: Math.round(antes * 1e3) / 1e3,
                buracoS: Math.round(buracoS * 1e3) / 1e3,
                provavel: true
              });
              proximo = k + PULO_DEPOIS;
              continue;
            }
          }
        }
        proximo = i + 1;
      }
      const corte = Math.min(proximo - JANELA_ANTES - 2, fim);
      if (corte > base) {
        pts = pts.slice(corte - base);
        base = corte;
      }
      return saidas;
    }
    function ler({ t, gLong, kmh, ...extra }) {
      if (typeof gLong !== "number" || !Number.isFinite(gLong) || typeof t !== "number") {
        base = base + pts.length;
        pts = [];
        proximo = base + 10;
        return [];
      }
      pts.push({ t, g: gLong, kmh: typeof kmh === "number" ? kmh : 0, extra });
      return examinar();
    }
    return { ler };
  }

  // src/domain/velocidade.js
  var FATOR_KMH = 3.6;
  function msParaKmh(ms) {
    return ms * FATOR_KMH;
  }
  function kmhParaMs(kmh) {
    return kmh / FATOR_KMH;
  }

  // web/command-box/cerebro/traseira-giro.js
  var KMH_MIN2 = 30;
  var GLAT_MIN = 0.2;
  var EXCESSO_FRAC = 0.3;
  var EXCESSO_MIN_DPS = 5;
  var DURACAO_MIN_MS = 200;
  var APRENDER_MIN = 50;
  var APRENDER_GLAT = 0.3;
  var G_MS2 = 9.80665;
  function giroEsperadoDps(gLat, kmh) {
    const v = kmhParaMs(kmh);
    return v > 0 ? gLat * G_MS2 / v * 180 / Math.PI : 0;
  }
  function criarDetectorTraseira() {
    let soma = 0, nAprendido = 0;
    let aberto = null;
    const sinal2 = () => nAprendido >= APRENDER_MIN && soma !== 0 ? Math.sign(soma) : 0;
    function fechar() {
      const a = aberto;
      aberto = null;
      if (!a || a.ultimoT - a.t < DURACAO_MIN_MS) return [];
      return [{ ...a.extra, t: a.t, duracaoMs: a.ultimoT - a.t, excessoDps: Math.round(a.pico * 10) / 10, provavel: true }];
    }
    function ler({ t, giroZ, gLat, kmh, ...extra }) {
      if (typeof t !== "number" || typeof giroZ !== "number" || !Number.isFinite(giroZ) || typeof gLat !== "number" || !Number.isFinite(gLat) || typeof kmh !== "number") return fechar();
      const esperado = giroEsperadoDps(gLat, kmh);
      if (kmh >= KMH_MIN2 && Math.abs(gLat) >= APRENDER_GLAT) {
        soma += giroZ * esperado;
        nAprendido++;
      }
      const s = sinal2();
      let excesso = 0;
      if (s !== 0 && kmh >= KMH_MIN2 && Math.abs(gLat) >= GLAT_MIN) {
        const medido = s * giroZ;
        if (medido * esperado > 0) {
          const m = Math.abs(medido), e = Math.abs(esperado);
          if (m > e * (1 + EXCESSO_FRAC) && m - e >= EXCESSO_MIN_DPS) excesso = m - e;
        }
      }
      if (excesso > 0) {
        if (!aberto) aberto = { t, ultimoT: t, pico: excesso, extra };
        aberto.ultimoT = t;
        if (excesso > aberto.pico) aberto.pico = excesso;
        return [];
      }
      return fechar();
    }
    return { ler, sinal: sinal2, aprendido: () => nAprendido };
  }

  // web/command-box/cerebro/lado-do-g.js
  var KMH_MIN3 = 30;
  var LAT_GPS_MIN = 0.25;
  var G_SENSOR_MIN = 0.15;
  var APRENDER_MIN2 = 25;
  var CONCORDANCIA_MIN = 0.6;
  var JANELA_MS = 480;
  var FOLGA_MS = 120;
  var PASSO_MIN_M = 3;
  var G_MS22 = 9.80665;
  function criarLadoDoG() {
    const hist = [];
    let lat0 = null, lng0 = null, mLng = null;
    let soma = 0, somaAbs = 0, leituras = 0;
    const concordancia = () => somaAbs > 0 ? Math.abs(soma) / somaAbs : 0;
    const sinal2 = () => leituras >= APRENDER_MIN2 && concordancia() >= CONCORDANCIA_MIN ? Math.sign(soma) : 0;
    function perto(alvo) {
      let m = null, dm = Infinity;
      for (let i = hist.length - 1; i >= 0; i--) {
        const d = Math.abs(hist[i].t - alvo);
        if (d < dm) {
          dm = d;
          m = hist[i];
        } else if (hist[i].t < alvo) break;
      }
      return dm <= FOLGA_MS ? m : null;
    }
    function ler({ t, lat, lng, kmh, gLat, zeroOk }) {
      if (typeof t !== "number" || !Number.isFinite(t) || typeof lat !== "number" || typeof lng !== "number") return;
      if (lat0 == null) {
        lat0 = lat;
        lng0 = lng;
        mLng = mPorGrauLng(lat);
      }
      const g = zeroOk === true && typeof gLat === "number" && Number.isFinite(gLat) ? gLat : null;
      hist.push({ t, e: (lng - lng0) * mLng, n: (lat - lat0) * M_POR_GRAU_LAT, kmh: typeof kmh === "number" ? kmh : null, gLat: g });
      while (hist.length && hist[0].t < t - 2 * JANELA_MS - 2 * FOLGA_MS) hist.shift();
      const c = hist[hist.length - 1], m = perto(t - JANELA_MS), a = perto(t - 2 * JANELA_MS);
      if (!m || !a || m === c || a === m || m.gLat == null || m.kmh == null || m.kmh < KMH_MIN3) return;
      const e1 = m.e - a.e, n1 = m.n - a.n, e2 = c.e - m.e, n2 = c.n - m.n;
      if (Math.hypot(e1, n1) < PASSO_MIN_M || Math.hypot(e2, n2) < PASSO_MIN_M) return;
      const giroDir = -Math.atan2(e1 * n2 - n1 * e2, e1 * e2 + n1 * n2);
      const dtS = (c.t - a.t) / 2e3;
      if (!(dtS > 0)) return;
      const latGps = kmhParaMs(m.kmh) * (giroDir / dtS) / G_MS22;
      if (Math.abs(latGps) < LAT_GPS_MIN || Math.abs(m.gLat) < G_SENSOR_MIN) return;
      soma += m.gLat * latGps;
      somaAbs += Math.abs(m.gLat * latGps);
      leituras++;
    }
    function corrigir(gLat) {
      if (typeof gLat !== "number") return gLat;
      return sinal2() < 0 ? -gLat : gLat;
    }
    function estado() {
      const s = sinal2();
      return { sinal: s, invertido: s < 0, leituras, concordancia: Math.round(concordancia() * 1e3) / 1e3 };
    }
    return { ler, corrigir, sinal: sinal2, estado };
  }

  // web/command-box/cerebro/trechos-volta.js
  var TIPO_PE_EMBAIXO = "SF";
  function meio(l) {
    return { lat: (l.a.lat + l.b.lat) / 2, lng: (l.a.lng + l.b.lng) / 2 };
  }
  function r1(v) {
    return Math.round(v * 10) / 10;
  }
  function r5(v) {
    return Math.round(v * 1e5) / 1e5;
  }
  function montarTrechosDaVolta(cadastro, o) {
    if (!Array.isArray(cadastro) || !cadastro.length) return { lista: [], erro: null };
    const tipoPorCurva = o && o.tipoPorCurva || {};
    const curvas = [], peEmbaixo = [];
    for (const c of cadastro) {
      const e = o.ondeNaVolta(meio(c.entrada_line_gps).lat, meio(c.entrada_line_gps).lng);
      const s = o.ondeNaVolta(meio(c.saida_line_gps).lat, meio(c.saida_line_gps).lng);
      const gpsApices = Array.isArray(c.apices_gps) && c.apices_gps.length ? c.apices_gps : [c.apice_gps];
      const noTracado = gpsApices.map((g) => o.ondeNaVolta(g.lat, g.lng));
      const a = noTracado[0];
      if (!e || !s || noTracado.some((x) => !x)) return { lista: [], erro: `${c.nome}: linha fora do traçado` };
      if (!(s.p > e.p)) return { lista: [], erro: `${c.nome}: saída não vem depois da entrada (ou a curva passa pela chegada)` };
      const tipo = tipoPorCurva[c.nome] || null;
      const item = {
        nome: c.nome,
        tipoCurva: tipo,
        de: e.p,
        ate: s.p,
        apiceP: a.p,
        entrada: { x: r1(e.x), y: r1(e.y) },
        apice: { x: r1(a.x), y: r1(a.y) },
        saida: { x: r1(s.x), y: r1(s.y) },
        apiceGps: { lat: gpsApices[0].lat, lng: gpsApices[0].lng },
        apices: noTracado.map((x) => ({ x: r1(x.x), y: r1(x.y) })),
        apicesGps: gpsApices.map((g) => ({ lat: g.lat, lng: g.lng }))
      };
      (tipo === TIPO_PE_EMBAIXO ? peEmbaixo : curvas).push(item);
    }
    curvas.sort((x, y) => x.de - y.de);
    for (let i = 1; i < curvas.length; i++) {
      if (curvas[i].de < curvas[i - 1].ate) return { lista: [], erro: `${curvas[i - 1].nome} e ${curvas[i].nome} se sobrepõem` };
    }
    const lista = [];
    let cursor = 0;
    const reta2 = (de, ate, para) => {
      const dentro2 = peEmbaixo.filter((c) => c.apiceP >= de && c.apiceP < ate).map((c) => c.nome);
      lista.push({ tipo: "reta", nome: "Reta → " + para, tipoCurva: null, de, ate, peEmbaixo: dentro2 });
    };
    for (const c of curvas) {
      if (c.de > cursor) reta2(cursor, c.de, c.nome);
      lista.push({
        tipo: "curva",
        nome: c.nome,
        tipoCurva: c.tipoCurva,
        de: c.de,
        ate: c.ate,
        entrada: c.entrada,
        apice: c.apice,
        saida: c.saida,
        apiceGps: c.apiceGps,
        apices: c.apices,
        apicesGps: c.apicesGps
      });
      cursor = c.ate;
    }
    if (cursor < 1) reta2(cursor, 1, "chegada");
    return { lista: lista.map((t, i) => ({ i: i + 1, ...t, de: r5(t.de), ate: r5(t.ate) })), erro: null };
  }

  // web/command-box/trechos-brasilia.js
  var TRECHOS_BRASILIA = [
    {
      "id": "ce78dc3a-ceb4-53b7-8481-d38b62cf1f22",
      "ordem": 0,
      "nome": "CURVA 01",
      "entrada_line_gps": {
        "a": {
          "lat": -15.772147,
          "lng": -47.898942
        },
        "b": {
          "lat": -15.7723863,
          "lng": -47.8988498
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.7727385,
          "lng": -47.8965379
        },
        "b": {
          "lat": -15.7726759,
          "lng": -47.8961678
        }
      },
      "apice_gps": {
        "lat": -15.7720833,
        "lng": -47.8967539
      },
      "apices_gps": [
        {
          "lat": -15.7720833,
          "lng": -47.8967539
        }
      ]
    },
    {
      "id": "bb99ec7c-cc04-5f0d-9c38-494d72558815",
      "ordem": 2,
      "nome": "CURVA DA RETA OPOSTA",
      "entrada_line_gps": {
        "a": {
          "lat": -15.7738283,
          "lng": -47.9004248
        },
        "b": {
          "lat": -15.7735953,
          "lng": -47.9004402
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.77505,
          "lng": -47.9018049
        },
        "b": {
          "lat": -15.7748252,
          "lng": -47.9015794
        }
      },
      "apice_gps": {
        "lat": -15.7741589,
        "lng": -47.9019408
      },
      "apices_gps": [
        {
          "lat": -15.7741589,
          "lng": -47.9019408
        }
      ]
    },
    {
      "id": "c175d6f2-366d-52fc-aa72-f3254202b9b2",
      "ordem": 3,
      "nome": "CURVA 2",
      "entrada_line_gps": {
        "a": {
          "lat": -15.7777681,
          "lng": -47.8956002
        },
        "b": {
          "lat": -15.7777931,
          "lng": -47.8959171
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.7796307,
          "lng": -47.8967418
        },
        "b": {
          "lat": -15.7800343,
          "lng": -47.8969349
        }
      },
      "apice_gps": {
        "lat": -15.7796078,
        "lng": -47.8958819
      },
      "apices_gps": [
        {
          "lat": -15.7796078,
          "lng": -47.8958819
        }
      ]
    },
    {
      "id": "cf329fd2-6698-5b6b-a687-a5f551a47ece",
      "ordem": 4,
      "nome": "CURVA DA JUNÇÃO",
      "entrada_line_gps": {
        "a": {
          "lat": -15.7789217,
          "lng": -47.9004853
        },
        "b": {
          "lat": -15.7786759,
          "lng": -47.9005409
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.777667,
          "lng": -47.9011385
        },
        "b": {
          "lat": -15.7774058,
          "lng": -47.9011026
        }
      },
      "apice_gps": {
        "lat": -15.7777266,
        "lng": -47.9019337
      },
      "apices_gps": [
        {
          "lat": -15.7777266,
          "lng": -47.9019337
        }
      ]
    },
    {
      "id": "3a4a6027-55d7-50b8-b338-72c4e556afdd",
      "ordem": 6,
      "nome": "CURVA DA BRUXA",
      "entrada_line_gps": {
        "a": {
          "lat": -15.7751628,
          "lng": -47.896941
        },
        "b": {
          "lat": -15.7751769,
          "lng": -47.8966992
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.7732317,
          "lng": -47.8979449
        },
        "b": {
          "lat": -15.773637,
          "lng": -47.8978742
        }
      },
      "apice_gps": {
        "lat": -15.7737025,
        "lng": -47.8970673
      },
      "apices_gps": [
        {
          "lat": -15.7737025,
          "lng": -47.8970673
        }
      ]
    },
    {
      "id": "5dfc81d1-041c-5047-b84d-0be051b14dcd",
      "ordem": 8,
      "nome": "CURVA DO PLACAR",
      "entrada_line_gps": {
        "a": {
          "lat": -15.7748094,
          "lng": -47.8991685
        },
        "b": {
          "lat": -15.7749891,
          "lng": -47.8989902
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.775169,
          "lng": -47.897642
        },
        "b": {
          "lat": -15.7753822,
          "lng": -47.8973866
        }
      },
      "apice_gps": {
        "lat": -15.7748441,
        "lng": -47.8974746
      },
      "apices_gps": [
        {
          "lat": -15.7748441,
          "lng": -47.8974746
        }
      ]
    },
    {
      "id": "96baf23c-1b45-5bd6-8d07-a4d3c1670161",
      "ordem": 9,
      "nome": 'CURVA "S"',
      "entrada_line_gps": {
        "a": {
          "lat": -15.7770507,
          "lng": -47.9008287
        },
        "b": {
          "lat": -15.7767558,
          "lng": -47.9008015
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.7750309,
          "lng": -47.9025097
        },
        "b": {
          "lat": -15.7752271,
          "lng": -47.9027001
        }
      },
      "apice_gps": {
        "lat": -15.776526,
        "lng": -47.9021616
      },
      "apices_gps": [
        {
          "lat": -15.776526,
          "lng": -47.9021616
        }
      ]
    },
    {
      "id": "6c64bc49-bea4-5013-8de8-b858189ee425",
      "ordem": 10,
      "nome": "CURVA DA VITÓRIA",
      "entrada_line_gps": {
        "a": {
          "lat": -15.7748812,
          "lng": -47.9026011
        },
        "b": {
          "lat": -15.7751267,
          "lng": -47.9029175
        }
      },
      "saida_line_gps": {
        "a": {
          "lat": -15.7735485,
          "lng": -47.9022087
        },
        "b": {
          "lat": -15.7732967,
          "lng": -47.9023204
        }
      },
      "apice_gps": {
        "lat": -15.7743052,
        "lng": -47.9028775
      },
      "apices_gps": [
        {
          "lat": -15.7743052,
          "lng": -47.9028775
        }
      ]
    }
  ];

  // web/command-box/tipos-curva-brasilia.js
  var TIPO_POR_CURVA = {
    "CURVA 01": "T5",
    // raio crescente (era T0)
    "CURVA DA RETA OPOSTA": "T1",
    // lenta pós-reta
    "CURVA 2": "T0",
    // média clássica (era T1)
    "CURVA DA JUNÇÃO": "T2",
    // raio decrescente (era T1)
    "CURVA DA BRUXA": "T0",
    // média clássica (era ND)
    "CURVA DO PLACAR": "T2",
    // raio decrescente (era SF, decisão do Flávio contra o dado)
    'CURVA "S"': "T4",
    // encadeada (era ND)
    "CURVA DA VITÓRIA": "SF"
    // sem freada — pé embaixo (era ND)
  };

  // web/cockpit/trecho-detector.js
  var DEG2RAD = Math.PI / 180;
  var RAD2DEG = 180 / Math.PI;
  var distMeters = distanciaPontos;
  var TrechoFase = Object.freeze({
    ANTES_ENTRADA: "antes-entrada",
    ENTRADA_FREIO: "entrada-freio",
    FREIO_APICE: "freio-apice",
    APICE_SAIDA: "apice-saida",
    POS_SAIDA: "pos-saida"
  });

  // web/command-box/cerebro/freadas-mapa.js
  var FREIO_G = -0.25;
  var SOLTOU_G = -0.1;
  var PASSO_FREADA_M = 2;
  var JUNTAR_FREADA_M = 15;
  var BURACO_FREADA_MS = 500;
  var TETO_ZONAS_VOLTA = 40;
  var TETO_PONTOS_ZONA = 600;
  var r12 = (x) => Math.round(x * 10) / 10;
  var r2 = (x) => Math.round(x * 100) / 100;
  function criarFreadasDoMapa(opts = {}) {
    const distM3 = opts.distM;
    if (typeof distM3 !== "function") throw new Error("criarFreadasDoMapa: falta distM (a conta de distância do cérebro)");
    let volta = [];
    let ultima = [];
    let zona = null;
    let candidato = null;
    let anterior = null;
    let soltaGeo = null;
    let zonaSolta = null;
    let ultimoGeoZona = null;
    const pt = (p) => ({ x: r12(p.x), y: r12(p.y), g: r2(p.g) });
    const marca = (p) => ({ x: r12(p.x), y: r12(p.y), kmh: p.kmh != null ? Math.round(p.kmh) : null });
    function abrir(p) {
      if (volta.length >= TETO_ZONAS_VOLTA) return;
      zona = { ini: marca(p), fim: null, picoG: r2(p.g), pico: { x: r12(p.x), y: r12(p.y) }, pts: [pt(p)] };
      ultimoGeoZona = p.geo;
      volta.push(zona);
    }
    function somar(p, forcar) {
      if (p.g < zona.picoG) {
        zona.picoG = r2(p.g);
        zona.pico = { x: r12(p.x), y: r12(p.y) };
      }
      if (zona.pts.length >= TETO_PONTOS_ZONA) return;
      if (forcar || distM3(ultimoGeoZona, p.geo) >= PASSO_FREADA_M) {
        zona.pts.push(pt(p));
        ultimoGeoZona = p.geo;
      }
    }
    function fechar(p) {
      if (!zona) return;
      const ult = zona.pts[zona.pts.length - 1];
      if (p && !(ult.x === r12(p.x) && ult.y === r12(p.y)) && zona.pts.length < TETO_PONTOS_ZONA) zona.pts.push(pt(p));
      zona.fim = p ? marca(p) : { x: ult.x, y: ult.y, kmh: null };
      soltaGeo = p ? p.geo : ultimoGeoZona;
      zonaSolta = zona;
      zona = null;
    }
    function quebrar() {
      if (zona) fechar(anterior);
      candidato = null;
      anterior = null;
      soltaGeo = null;
      zonaSolta = null;
    }
    function ponto2(p) {
      if (!p || typeof p.t !== "number") return;
      const bom = p.x != null && p.y != null && typeof p.g === "number" && Number.isFinite(p.g) && p.geo;
      if (!bom || anterior && p.t - anterior.t > BURACO_FREADA_MS) {
        quebrar();
        if (!bom) return;
      }
      if (zona) {
        if (p.g > SOLTOU_G) fechar(p);
        else somar(p, false);
      } else if (p.g < FREIO_G) {
        if (candidato) {
          if (zonaSolta && soltaGeo && volta.includes(zonaSolta) && distM3(soltaGeo, candidato.geo) <= JUNTAR_FREADA_M) {
            zona = zonaSolta;
            zona.fim = null;
            zonaSolta = null;
            ultimoGeoZona = zona.pts.length ? soltaGeo : candidato.geo;
            somar(candidato, true);
          } else {
            abrir(candidato);
          }
          candidato = null;
          if (zona) somar(p, false);
        } else {
          candidato = p;
        }
      } else {
        candidato = null;
      }
      anterior = p;
    }
    function novaVolta() {
      const continuar = zona && anterior ? anterior : null;
      if (zona) fechar(anterior);
      ultima = volta;
      volta = [];
      soltaGeo = null;
      zonaSolta = null;
      candidato = null;
      if (continuar) abrir(continuar);
    }
    function snapshot() {
      return { volta, ultima };
    }
    return { ponto: ponto2, novaVolta, snapshot };
  }
  var DESENHO_FREADA = {
    gDe: 0.25,
    gAte: 1,
    // |G| da faixa mais fina/laranja até a mais grossa/vermelha
    larguraDe: 6.5,
    larguraAte: 14,
    corDe: 16747069,
    corAte: 16719390,
    tracoU: 26,
    tracoPisouCor: 16719390,
    tracoSoltouCor: 16777215,
    tracoLargura: 3,
    opVolta: 0.95,
    opUltima: 0.3,
    escalaUltima: 0.6
  };
  function misturar(c1, c2, f) {
    const p = (c, s) => c >> s & 255;
    const m = (s) => Math.round(p(c1, s) + (p(c2, s) - p(c1, s)) * f);
    return m(16) << 16 | m(8) << 8 | m(0);
  }
  function traco(x, y, dx, dy, meio2) {
    const n = Math.hypot(dx, dy);
    if (!(n > 0)) return null;
    const px = -dy / n * meio2, py = dx / n * meio2;
    return [r12(x - px), r12(y - py), r12(x + px), r12(y + py)];
  }
  function direcao(pts, i, passo) {
    for (let j2 = i + passo; j2 >= 0 && j2 < pts.length; j2 += passo) {
      const dx = (pts[j2].x - pts[i].x) * passo, dy = (pts[j2].y - pts[i].y) * passo;
      if (Math.hypot(dx, dy) >= 4) return [dx, dy];
    }
    const j = passo > 0 ? pts.length - 1 : 0;
    return [(pts[j].x - pts[i].x) * passo, (pts[j].y - pts[i].y) * passo];
  }
  function desenhoDasFreadas(freadas2, { comUltima = false } = {}) {
    const D = DESENHO_FREADA;
    const linhas = [], tracos = [];
    if (!freadas2) return { linhas, tracos };
    const grupos = [[freadas2.volta || [], D.opVolta, 1]];
    if (comUltima) grupos.unshift([freadas2.ultima || [], D.opUltima, D.escalaUltima]);
    for (const [zonas, op, esc] of grupos) {
      for (const z of zonas) {
        const pts = z.pts || [];
        for (let i = 1; i < pts.length; i++) {
          const g = (pts[i - 1].g + pts[i].g) / 2;
          const f = Math.min(1, Math.max(0, (Math.abs(Math.min(0, g)) - D.gDe) / (D.gAte - D.gDe)));
          linhas.push([
            pts[i - 1].x,
            pts[i - 1].y,
            pts[i].x,
            pts[i].y,
            r12((D.larguraDe + (D.larguraAte - D.larguraDe) * f) * esc),
            misturar(D.corDe, D.corAte, f),
            op
          ]);
        }
        if (pts.length >= 2) {
          const [ax, ay] = direcao(pts, 0, 1);
          const ti = traco(pts[0].x, pts[0].y, ax, ay, D.tracoU / 2 * esc);
          if (ti) tracos.push([...ti, r12(D.tracoLargura * esc), D.tracoPisouCor, op]);
          if (z.fim) {
            const k = pts.length - 1, [bx, by] = direcao(pts, k, -1);
            const tf = traco(pts[k].x, pts[k].y, bx, by, D.tracoU / 2 * esc);
            if (tf) tracos.push([...tf, r12(D.tracoLargura * esc), D.tracoSoltouCor, op]);
          }
        }
      }
    }
    return { linhas, tracos };
  }

  // web/command-box/cerebro/cerebro-gps-tv.js
  var MARCO_CHEGADA_BRASILIA = {
    a_gps: { lat: -15.7728816, lng: -47.9000707 },
    b_gps: { lat: -15.7725493, lng: -47.9001926 }
  };
  var SETORES_FRAC_PADRAO = [1 / 3, 2 / 3];
  var SENTIDO_BRASILIA = 1;
  var G_FREIO = -0.1;
  var G_ACEL = 0.1;
  var EMBALO_KMH_S = -1;
  var JANELA_FASE_MS = 500;
  var PASSO_RASTRO_M = 4;
  var RASTRO_G_S = 3;
  var PASSO_G_MS = 100;
  var SEM_DADO_MS = 2500;
  var PANCADA_G = 0.15;
  var LUGAR_M = 13;
  var PARADO_KMH = 5;
  var PARADA_S = 20;
  var KM_KMH_MIN = 3;
  var KM_BURACO_MS = 2e3;
  var KM_PRECISAO_M = 10;
  var KM_SALTO_M = 60;
  var RESFRIA_FRAC = 0.25;
  var DESVIO_TRECHO_BOX = 0.08;
  var BURACO_LINHA_MS = 250;
  var FUSO_PISTA = "America/Sao_Paulo";
  var fmtDiaPista = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO_PISTA, year: "numeric", month: "2-digit", day: "2-digit" });
  function diaDaPista(ms) {
    if (typeof ms !== "number" || !Number.isFinite(ms)) return null;
    return fmtDiaPista.format(new Date(ms));
  }
  function criarVigiaSessao() {
    let dia = null, n = 0;
    return {
      /** true = este ponto abre uma sessão nova (recomeçar antes de dar o ponto ao cérebro). */
      ponto(p) {
        const d = diaDaPista(p && p.tWall);
        if (d == null) return false;
        const nova = dia != null && d !== dia;
        dia = d;
        if (nova) n += 1;
        return nova;
      },
      /** Dia da sessão em curso (null antes do 1º ponto) e quantas vezes a sessão recomeçou desde que a tela abriu. */
      estado() {
        return { dia, recomecos: n };
      }
    };
  }
  var MOTIVO_SINAL = "sinal falhou";
  function trechoVale(v, i) {
    return !!v && Number.isInteger(i) && i >= (v.trechosDesde || 0) && i < (v.trechosValem || 0);
  }
  var PRECISAO_MAX_M = 50;
  var SALTO_FRAC_MAX = 0.05;
  var TETO_PONTOS_VOLTA = 6e3;
  var TETO_PERFIL_VOLTA = 2e4;
  function emFaixaBrasilia(lat, lng) {
    return lat < -15.7 && lat > -15.8 && lng < -47.8 && lng > -48;
  }
  function distM(a, b) {
    const kLat = M_POR_GRAU_LAT, kLng = mPorGrauLng(a.lat);
    return Math.hypot((b.lat - a.lat) * kLat, (b.lng - a.lng) * kLng);
  }
  function mod1(v) {
    return (v % 1 + 1) % 1;
  }
  function faseDe(gLong, dvKmhS = null) {
    if (typeof gLong !== "number") return null;
    if (gLong <= G_FREIO) return "freio";
    if (gLong >= G_ACEL) return "acel";
    if (typeof dvKmhS === "number" && Number.isFinite(dvKmhS)) return dvKmhS <= EMBALO_KMH_S ? "embalo" : "acel";
    return "embalo";
  }
  function r13(v) {
    return Math.round(v * 10) / 10;
  }
  function r3(v) {
    return Math.round(v * 1e3) / 1e3;
  }
  function media(xs) {
    return xs.reduce((s, v) => s + v, 0) / xs.length;
  }
  function desvio(xs) {
    const m = media(xs);
    return Math.sqrt(media(xs.map((v) => (v - m) * (v - m))));
  }
  function mediana(xs) {
    const s = xs.filter((x) => x != null).sort((a, b) => a - b);
    if (!s.length) return null;
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function lugaresRepetidos(pancadas, voltaM) {
    if (!(voltaM > 0)) return [];
    const tolFrac = LUGAR_M / voltaM;
    const ps = pancadas.filter((p) => p.n >= 1 && p.p != null).slice().sort((a, b) => a.p - b.p);
    const grupos = [];
    for (const p of ps) {
      const g = grupos.find((gr) => Math.min(Math.abs(p.p - gr.p), 1 - Math.abs(p.p - gr.p)) <= tolFrac);
      if (g) {
        g.itens.push(p);
        g.p = media(g.itens.map((i) => i.p));
      } else grupos.push({ p: p.p, itens: [p] });
    }
    return grupos.map((g) => {
      const voltasN = [...new Set(g.itens.map((i) => i.n))].sort((a, b) => a - b);
      const pico = g.itens.reduce((m, i) => Math.abs(i.g) > Math.abs(m.g) ? i : m);
      return { frac: Math.round(g.p * 1e4) / 1e4, x: pico.x, y: pico.y, voltas: voltasN, n: g.itens.length, maxG: pico.g };
    }).filter((l) => l.voltas.length >= 2).sort((a, b) => b.voltas.length - a.voltas.length || a.frac - b.frac);
  }
  function consistenciaDe(voltas, nSetores) {
    if (voltas.length < 2) return null;
    const ts = voltas.map((v) => v.tempoS);
    const m = media(ts);
    const fora = voltas.reduce((a, v) => Math.abs(v.tempoS - m) > Math.abs(a.tempoS - m) ? v : a);
    const desvioSetoresS = [];
    for (let i = 0; i < nSetores; i++) {
      const xs = voltas.filter((v) => v.setoresS).map((v) => v.setoresS[i]);
      desvioSetoresS.push(xs.length >= 2 ? r3(desvio(xs)) : null);
    }
    return {
      nVoltas: voltas.length,
      mediaS: r3(m),
      desvioS: r3(desvio(ts)),
      amplitudeS: r3(Math.max(...ts) - Math.min(...ts)),
      desvioSetoresS,
      voltaMaisFora: { n: fora.n, difS: r3(fora.tempoS - m) }
    };
  }
  function novosPicos() {
    return { freioMax: null, acelMax: null, latMax: null, combinadoMax: null, n: 0 };
  }
  function somarPico(p, gl, gt) {
    p.n++;
    if (gl < 0 && (p.freioMax == null || gl < p.freioMax)) p.freioMax = gl;
    if (gl > 0 && (p.acelMax == null || gl > p.acelMax)) p.acelMax = gl;
    if (p.latMax == null || Math.abs(gt) > Math.abs(p.latMax)) p.latMax = gt;
    const c = Math.hypot(gl, gt);
    if (p.combinadoMax == null || c > p.combinadoMax) p.combinadoMax = c;
  }
  function criarCerebroGpsTv(opts = {}) {
    const marco = opts.marcoChegada || MARCO_CHEGADA_BRASILIA;
    const setoresFrac = (opts.setoresFrac || SETORES_FRAC_PADRAO).slice().sort((a, b) => a - b);
    const nSetores = setoresFrac.length + 1;
    const sentido = opts.sentido === -1 ? -1 : SENTIDO_BRASILIA;
    const guardarVoltas = opts.guardarVoltas === true;
    const guardarPontos = opts.guardarPontos === true;
    const aceitos = [];
    let viuGVert = false;
    let gVertLeituras = 0, gVertAcima = 0;
    const projetar = opts.projetar || ((lat, lng) => {
      if (!emFaixaBrasilia(lat, lng)) return null;
      const p = geoParaCommandBox(lat, lng);
      return { x: p.x, y: p.y, frac: fracDe(p.x, p.y) };
    });
    const meio2 = { lat: (marco.a_gps.lat + marco.b_gps.lat) / 2, lng: (marco.a_gps.lng + marco.b_gps.lng) / 2 };
    const pChegada = projetar(meio2.lat, meio2.lng);
    const fracChegada = pChegada ? pChegada.frac : 0;
    const cadastroTrechos = opts.trechos !== void 0 ? opts.trechos : opts.projetar ? null : TRECHOS_BRASILIA;
    const cortes = montarTrechosDaVolta(cadastroTrechos, {
      tipoPorCurva: opts.tipoPorCurva || (cadastroTrechos === TRECHOS_BRASILIA ? TIPO_POR_CURVA : {}),
      ondeNaVolta: (lat, lng) => {
        const p = projetar(lat, lng);
        return p ? { x: p.x, y: p.y, p: mod1(sentido * (p.frac - fracChegada)) } : null;
      }
    });
    const trechos = cortes.lista;
    const linhasTrecho = trechos.slice(1).map((tr) => tr.de);
    let agora = null;
    let ultimoT = null;
    let voltaN = 0;
    let inicioVoltaT = null;
    let cruzSetorT = [];
    let progAnterior = null;
    const voltas = [];
    let rastroVolta = [];
    let rastroUltima = [];
    const freadasMapa = criarFreadasDoMapa({ distM });
    let ultimoRastroGeo = null;
    let gRastro = [];
    let gVolta = [];
    let gUltima = [];
    let ultimoGT = null;
    let picosVolta = novosPicos();
    let picosUltima = null;
    let perfilVolta = [];
    const pontoAgora = { p: null, kmh: null, x: null, y: null, gl: null, ga: null, z: false };
    let temPontoAgora = false;
    const perfilAntes = [];
    let distVolta = 0, ultimoGeoVolta = null;
    let metrosVolta = 0, ultimoGeoMetros = null, voltaMedidaM = null;
    const metrosDasVoltas = [];
    let kmSessaoM = 0, ultimoGeoKm = null;
    const pancadas = [];
    let grupoPancada = null;
    let lugaresGuardados = null, lugaresChave = null;
    function lugaresDaSessao() {
      const u = pancadas[pancadas.length - 1];
      const chave = pancadas.length + "|" + (u ? u.g + "|" + u.p : "-") + "|" + voltaMedidaM;
      if (chave !== lugaresChave) {
        lugaresGuardados = lugaresRepetidos(pancadas, voltaMedidaM);
        lugaresChave = chave;
      }
      return lugaresGuardados;
    }
    const trocas = [];
    const detTroca = criarDetectorTrocaMarcha();
    const traseiras = [];
    const detTraseira = criarDetectorTraseira();
    const ladoG = criarLadoDoG();
    let viuGiro = false;
    let cruzTrechoT = [];
    let trechoMedidas = [];
    let kmhPonto = null;
    let paradoDesdeT = null, paradoProg = null, paradoVoltaN = null, paradaContada = false;
    let aquecerProxima = false;
    let voltaTeveParada = false;
    let buracoIniVolta = null;
    let histKmh = [];
    let faseAcertar = [];
    function dvEntre(tA, tB) {
      let a = null, b = null;
      for (let i = histKmh.length - 1; i >= 0; i--) if (histKmh[i].t <= tA) {
        a = histKmh[i];
        break;
      }
      for (const h of histKmh) if (h.t >= tB) {
        b = h;
        break;
      }
      if (!a || !b) return null;
      const dt = b.t - a.t, pedido = tB - tA;
      if (dt < 0.9 * pedido || dt > 1.5 * pedido) return null;
      return (b.kmh - a.kmh) / (dt / 1e3);
    }
    function novaMedida(kmhEntrada) {
      return { kmhEntrada, kmhMin: null, minX: null, minY: null, kmhSaida: null, apiceM: null };
    }
    function medirApice(i, m, lat, lng) {
      const tr = trechos[i];
      if (!tr || tr.tipo !== "curva" || !tr.apiceGps) return;
      const alvos = tr.apicesGps && tr.apicesGps.length ? tr.apicesGps : [tr.apiceGps];
      const d = Math.min(...alvos.map((g) => distMeters({ lat, lng }, g)));
      if (m.apiceM == null || d < m.apiceM) m.apiceM = d;
    }
    function contarTrocas(v) {
      const da = trocas.filter((tr) => tr.n === v.n);
      v.trocas = da.length;
      v.trocaBuracoMedioS = da.length ? r3(media(da.map((tr) => tr.buracoS))) : null;
    }
    function contarTraseiras(v) {
      const da = traseiras.filter((e) => e.n === v.n);
      v.traseira = da.length;
      v.traseiraMaxDps = da.length ? Math.max(...da.map((e) => e.excessoDps)) : null;
    }
    function fecharVolta(t, buracoFimS) {
      const tempoS = (t - inicioVoltaT) / 1e3;
      let setoresS = null;
      if (cruzSetorT.length === nSetores - 1) {
        setoresS = [];
        let antes = inicioVoltaT;
        for (const c of cruzSetorT) {
          setoresS.push((c - antes) / 1e3);
          antes = c;
        }
        setoresS.push(tempoS - setoresS.reduce((s, v2) => s + v2, 0));
        setoresS = setoresS.map(r3);
      }
      const daVolta = pancadas.filter((p) => p.n === voltaN);
      const v = {
        n: voltaN,
        inicioT: inicioVoltaT,
        fimT: t,
        tempoS: r3(tempoS),
        setoresS,
        picosG: picosVolta.n ? picosVolta : null,
        pancadas: daVolta.length,
        pancadaMaxG: daVolta.length ? daVolta.reduce((m, p) => Math.abs(p.g) > Math.abs(m) ? p.g : m, 0) : null
      };
      v.buracoIniS = buracoIniVolta;
      v.buracoFimS = buracoFimS != null ? buracoFimS : null;
      v.descarte = voltaTeveParada ? "parada" : aquecerProxima ? "aquecimento" : v.buracoIniS != null || v.buracoFimS != null ? MOTIVO_SINAL : null;
      if (!voltaTeveParada) aquecerProxima = false;
      v.trechos = null;
      if (trechos.length && cruzTrechoT.length === linhasTrecho.length && trechoMedidas.length === trechos.length) {
        const fim = trechoMedidas[trechoMedidas.length - 1];
        if (fim.kmhSaida == null) fim.kmhSaida = kmhPonto;
        let antes = inicioVoltaT;
        const tempos = cruzTrechoT.map((c) => {
          const d = (c - antes) / 1e3;
          antes = c;
          return d;
        });
        tempos.push(tempoS - tempos.reduce((s, x) => s + x, 0));
        const marcos = [inicioVoltaT, ...cruzTrechoT, t];
        v.trechos = tempos.map((d, i) => {
          const m = trechoMedidas[i];
          return {
            inicioT: marcos[i],
            fimT: marcos[i + 1],
            tempoS: r3(d),
            kmhEntrada: m.kmhEntrada != null ? r13(m.kmhEntrada) : null,
            kmhMin: m.kmhMin != null ? r13(m.kmhMin) : null,
            minX: m.minX,
            minY: m.minY,
            kmhSaida: m.kmhSaida != null ? r13(m.kmhSaida) : null,
            apiceM: m.apiceM != null ? r13(m.apiceM) : null
          };
        });
      }
      contarTrocas(v);
      contarTraseiras(v);
      if (guardarVoltas) {
        v.perfil = perfilVolta;
        v.rastro = rastroVolta;
        v.distM = Math.round(distVolta);
      }
      if (metrosVolta > 0) {
        metrosDasVoltas.push(metrosVolta);
        voltaMedidaM = Math.round(mediana(metrosDasVoltas));
      }
      voltas.push(v);
      rastroUltima = rastroVolta;
      gUltima = gVolta;
      picosUltima = picosVolta.n ? picosVolta : null;
    }
    const detector = criarDetectorChegada(marco, ({ t }) => {
      if (t == null) return;
      const buracoS = agora && t - agora.t > BURACO_LINHA_MS ? r3((t - agora.t) / 1e3) : null;
      if (inicioVoltaT != null) fecharVolta(t, buracoS);
      buracoIniVolta = buracoS;
      voltaN++;
      inicioVoltaT = t;
      cruzSetorT = [];
      cruzTrechoT = [];
      trechoMedidas = trechos.length ? [novaMedida(kmhPonto)] : [];
      rastroVolta = [];
      gVolta = [];
      picosVolta = novosPicos();
      freadasMapa.novaVolta();
      perfilVolta = [];
      distVolta = 0;
      ultimoGeoVolta = null;
      metrosVolta = 0;
      ultimoGeoMetros = null;
      voltaTeveParada = false;
    });
    function marcarParada() {
      paradaContada = true;
      aquecerProxima = true;
      if (inicioVoltaT == null || paradoVoltaN !== voltaN) return;
      voltaTeveParada = true;
      const ant = voltas[voltas.length - 1];
      if (ant && ant.n === voltaN - 1 && (!ant.descarte || ant.descarte === MOTIVO_SINAL) && paradoProg != null && paradoProg < RESFRIA_FRAC) ant.descarte = "resfriamento";
    }
    function verParada(t, kmh, prog) {
      if (kmh == null) return;
      if (kmh >= PARADO_KMH) {
        paradoDesdeT = null;
        paradaContada = false;
        return;
      }
      if (paradoDesdeT == null) {
        paradoDesdeT = t;
        paradoProg = prog;
        paradoVoltaN = voltaN;
      }
      if (paradaContada || t - paradoDesdeT < PARADA_S * 1e3) return;
      marcarParada();
    }
    function marcarValidade(validas) {
      const nT = trechos.length;
      const comTodos = (v) => nT > 0 && Array.isArray(v.trechos) && v.trechos.length === nT;
      const refs = validas.filter(comTodos);
      for (const v of voltas) {
        v.trechosDesde = v.buracoIniS != null ? 1 : 0;
        if (!comTodos(v)) {
          v.trechosValem = 0;
          continue;
        }
        let ate = nT;
        if (!v.descarte || v.descarte === MOTIVO_SINAL) ate = nT;
        else if (v.descarte !== "resfriamento" || !refs.length) ate = 0;
        else {
          for (let i = nT - 1; i >= 0; i--) {
            const med = mediana(refs.map((r) => r.trechos[i].tempoS));
            if (med == null || Math.abs(v.trechos[i].tempoS / med - 1) > DESVIO_TRECHO_BOX) ate = i;
            else break;
          }
        }
        if (v.buracoFimS != null) ate = Math.min(ate, nT - 1);
        v.trechosValem = ate;
      }
    }
    function feedGps(g) {
      if (!g || typeof g.lat !== "number") return false;
      const lng = typeof g.lng === "number" ? g.lng : g.lon;
      if (typeof lng !== "number") return false;
      if (!pontoGpsAceito(g)) return false;
      if (g.fix != null && g.fix < 3) return false;
      const prec = g.accM != null ? g.accM : g.hacc;
      if (prec != null && !(prec < PRECISAO_MAX_M)) return false;
      const t = typeof g.tWall === "number" ? g.tWall : typeof g.t === "number" ? g.t : null;
      if (t == null) return false;
      if (ultimoT != null && t <= ultimoT) return false;
      ultimoT = t;
      const kmh = typeof g.kmh === "number" ? g.kmh : null;
      kmhPonto = kmh;
      if (agora && t - agora.t > SEM_DADO_MS && paradoDesdeT != null && !paradaContada) marcarParada();
      if (kmh != null && Number.isFinite(kmh)) {
        histKmh.push({ t, kmh });
        while (histKmh.length && histKmh[0].t < t - 3e3) histKmh.shift();
      }
      while (faseAcertar.length && t >= faseAcertar[0].t + JANELA_FASE_MS) {
        const q = faseAcertar.shift();
        const dv = dvEntre(q.t - JANELA_FASE_MS, q.t + JANELA_FASE_MS);
        if (dv != null) q.p.fase = faseDe(q.gLong, dv);
      }
      detector.ingestGps({ lat: g.lat, lng, t });
      const pos = projetar(g.lat, lng);
      const temG = typeof g.gLong === "number" && typeof g.gLat === "number";
      ladoG.ler({ t, lat: g.lat, lng, kmh, gLat: temG ? g.gLat : null, zeroOk: g.zeroOk });
      const gLong = temG ? g.gLong : null, gLat = temG ? ladoG.corrigir(g.gLat) : null;
      const zeroOk = temG && g.zeroOk === true;
      const gVert = typeof g.gVert === "number" && Number.isFinite(g.gVert) ? g.gVert : null;
      if (gVert != null) {
        viuGVert = true;
        if (kmh != null && kmh >= PARADO_KMH) {
          gVertLeituras++;
          if (Math.abs(gVert) > PANCADA_G) gVertAcima++;
        }
      }
      const progAqui = pos ? mod1(sentido * (pos.frac - fracChegada)) : null;
      verParada(t, kmh, progAqui);
      const aquiKm = { lat: g.lat, lng, t };
      if (ultimoGeoKm && t - ultimoGeoKm.t < KM_BURACO_MS && (kmh || 0) >= KM_KMH_MIN && !(prec > KM_PRECISAO_M)) {
        const d = distM(ultimoGeoKm, aquiKm);
        if (d < KM_SALTO_M) kmSessaoM += d;
      }
      ultimoGeoKm = aquiKm;
      if (pos) {
        const prog = progAqui;
        if (inicioVoltaT != null && progAnterior != null && cruzSetorT.length < nSetores - 1) {
          const linha = setoresFrac[cruzSetorT.length];
          const passo = prog - progAnterior;
          if (progAnterior < linha && prog >= linha && passo > 0 && passo < SALTO_FRAC_MAX) cruzSetorT.push(t);
        }
        if (inicioVoltaT != null && trechoMedidas.length) {
          const passo = progAnterior != null ? prog - progAnterior : null;
          while (passo != null && cruzTrechoT.length < linhasTrecho.length) {
            const linha = linhasTrecho[cruzTrechoT.length];
            if (!(progAnterior < linha && prog >= linha && passo > 0 && passo < SALTO_FRAC_MAX)) break;
            cruzTrechoT.push(t);
            const sai = trechoMedidas[trechoMedidas.length - 1];
            sai.kmhSaida = kmh;
            if (kmh != null && (sai.kmhMin == null || kmh < sai.kmhMin)) {
              sai.kmhMin = kmh;
              sai.minX = r13(pos.x);
              sai.minY = r13(pos.y);
            }
            medirApice(trechoMedidas.length - 1, sai, g.lat, lng);
            trechoMedidas.push(novaMedida(kmh));
          }
          const m = trechoMedidas[trechoMedidas.length - 1];
          if (kmh != null && (m.kmhMin == null || kmh < m.kmhMin)) {
            m.kmhMin = kmh;
            m.minX = r13(pos.x);
            m.minY = r13(pos.y);
          }
          medirApice(trechoMedidas.length - 1, m, g.lat, lng);
        }
        progAnterior = prog;
        if (inicioVoltaT != null) {
          const aquiM = { lat: g.lat, lng };
          if (ultimoGeoMetros) metrosVolta += distM(ultimoGeoMetros, aquiM);
          ultimoGeoMetros = aquiM;
        }
        if (guardarVoltas) {
          pontoAgora.p = Math.round(prog * 1e5) / 1e5;
          pontoAgora.kmh = kmh != null ? r13(kmh) : null;
          pontoAgora.x = r13(pos.x);
          pontoAgora.y = r13(pos.y);
          pontoAgora.gl = temG ? r3(gLong) : null;
          pontoAgora.ga = temG ? r3(gLat) : null;
          pontoAgora.z = zeroOk;
          temPontoAgora = true;
        }
        if (guardarVoltas && inicioVoltaT == null && kmh != null && perfilAntes.length < TETO_PERFIL_VOLTA) {
          perfilAntes.push({ p: Math.round(prog * 1e5) / 1e5, kmh: r13(kmh) });
        }
        if (guardarVoltas && inicioVoltaT != null && perfilVolta.length < TETO_PERFIL_VOLTA) {
          const aqui = { lat: g.lat, lng };
          if (ultimoGeoVolta) distVolta += distM(ultimoGeoVolta, aqui);
          ultimoGeoVolta = aqui;
          perfilVolta.push({
            t: r3((t - inicioVoltaT) / 1e3),
            p: Math.round(prog * 1e5) / 1e5,
            d: r13(distVolta),
            kmh: kmh != null ? r13(kmh) : null,
            x: r13(pos.x),
            y: r13(pos.y),
            gl: temG ? r3(gLong) : null,
            ga: temG ? r3(gLat) : null,
            z: zeroOk
          });
        }
      } else if (guardarVoltas && temPontoAgora) {
        pontoAgora.p = null;
        pontoAgora.x = null;
        pontoAgora.y = null;
      }
      if (gVert != null) {
        if (Math.abs(gVert) > PANCADA_G) {
          if (!grupoPancada) {
            grupoPancada = { n: voltaN, p: null, x: null, y: null, g: 0, t };
            pancadas.push(grupoPancada);
          }
          if (Math.abs(gVert) > Math.abs(grupoPancada.g)) {
            grupoPancada.g = r3(gVert);
            grupoPancada.t = t;
            grupoPancada.p = progAqui != null ? Math.round(progAqui * 1e5) / 1e5 : null;
            grupoPancada.x = pos ? r13(pos.x) : null;
            grupoPancada.y = pos ? r13(pos.y) : null;
          }
        } else grupoPancada = null;
      }
      const achadas = detTroca.ler(zeroOk ? { t, gLong, kmh: kmh != null ? kmh : 0, n: voltaN, x: pos ? r13(pos.x) : null, y: pos ? r13(pos.y) : null } : { t, gLong: null });
      for (const tr of achadas) {
        trocas.push(tr);
        const fechada = voltas.find((v) => v.n === tr.n);
        if (fechada) contarTrocas(fechada);
      }
      const giroZ = typeof g.giroZ === "number" && Number.isFinite(g.giroZ) ? g.giroZ : null;
      if (giroZ != null) viuGiro = true;
      const saidas = detTraseira.ler(zeroOk && giroZ != null ? { t, giroZ, gLat, kmh: kmh != null ? kmh : 0, n: voltaN, x: pos ? r13(pos.x) : null, y: pos ? r13(pos.y) : null } : { t });
      for (const e of saidas) {
        traseiras.push(e);
        const fechada = voltas.find((v) => v.n === e.n);
        if (fechada) contarTraseiras(fechada);
      }
      if (pos && (!ultimoRastroGeo || distM(ultimoRastroGeo, { lat: g.lat, lng }) >= PASSO_RASTRO_M)) {
        ultimoRastroGeo = { lat: g.lat, lng };
        if (rastroVolta.length < TETO_PONTOS_VOLTA) {
          const dvAtras = zeroOk && kmh != null ? dvEntre(t - 2 * JANELA_FASE_MS, t) : null;
          const ponto2 = {
            x: r13(pos.x),
            y: r13(pos.y),
            kmh: kmh != null ? Math.round(kmh) : null,
            fase: zeroOk ? faseDe(gLong, dvAtras) : null
          };
          rastroVolta.push(ponto2);
          if (ponto2.fase != null && gLong > G_FREIO && gLong < G_ACEL && kmh != null) faseAcertar.push({ p: ponto2, t, gLong });
        }
      }
      freadasMapa.ponto({ t, x: pos ? pos.x : null, y: pos ? pos.y : null, kmh, g: zeroOk ? gLong : null, geo: { lat: g.lat, lng } });
      if (temG) {
        gRastro.push({ t, l: gLong, a: gLat });
        while (gRastro.length && t - gRastro[0].t > RASTRO_G_S * 1e3) gRastro.shift();
        if (zeroOk) {
          somarPico(picosVolta, gLong, gLat);
          if ((ultimoGT == null || t - ultimoGT >= PASSO_G_MS) && gVolta.length < TETO_PONTOS_VOLTA) {
            gVolta.push({ l: r3(gLong), a: r3(gLat) });
            ultimoGT = ultimoGT == null || t - ultimoGT >= 2 * PASSO_G_MS ? t : ultimoGT + PASSO_G_MS;
          }
        }
      }
      agora = {
        t,
        lat: g.lat,
        lng,
        kmh,
        gLong,
        gLat,
        zeroOk,
        gVert,
        gTotal: temG ? r3(Math.hypot(gLong, gLat)) : null,
        x: pos ? r13(pos.x) : null,
        y: pos ? r13(pos.y) : null,
        frac: pos ? pos.frac : null
      };
      if (guardarPontos) aceitos.push(g);
      return true;
    }
    function melhor(lista, f) {
      let m = null;
      for (const v of lista) {
        const x = f(v);
        if (x != null && (m == null || x < m)) m = x;
      }
      return m;
    }
    function snapshot(nowMs) {
      const fresco = agora != null && (nowMs == null || nowMs - agora.t <= SEM_DADO_MS);
      if (nowMs != null && agora && nowMs - agora.t > SEM_DADO_MS && paradoDesdeT != null && !paradaContada) marcarParada();
      const ultima = voltas.length ? voltas[voltas.length - 1] : null;
      const validas = voltas.filter((v) => !v.descarte), ultimaValida = validas.length ? validas[validas.length - 1] : null;
      marcarValidade(validas);
      const melhorVolta = validas.reduce((m, v) => m == null || v.tempoS < m.tempoS ? v : m, null);
      const melhoresSetores = [];
      for (let i = 0; i < nSetores; i++) melhoresSetores.push(melhor(validas, (v) => v.setoresS ? v.setoresS[i] : null));
      const idealSetores = melhoresSetores.every((s) => s != null) ? r3(melhoresSetores.reduce((s, v) => s + v, 0)) : null;
      const refTrechos = trechos.map((_, i) => {
        let m = null;
        for (const v of voltas) {
          if (!trechoVale(v, i)) continue;
          const x = v.trechos[i].tempoS;
          if (x != null && (m == null || x < m.tempoS)) m = { n: v.n, tempoS: x };
        }
        return m;
      });
      const melhoresValidos = refTrechos.map((r) => r ? r.tempoS : null);
      const idealValidas = trechos.length && refTrechos.every((r) => r) ? r3(melhoresValidos.reduce((s, v) => s + v, 0)) : null;
      const idealS = idealValidas != null ? idealValidas : idealSetores;
      const referencia = {
        n: melhorVolta ? melhorVolta.n : null,
        tempoS: melhorVolta ? melhorVolta.tempoS : null,
        nome: melhorVolta ? "melhor volta válida · V" + melhorVolta.n : null,
        idealS,
        idealComo: idealValidas != null ? "trechos" : idealSetores != null ? "setores" : null,
        trechos: refTrechos,
        // buracoS: o maior buraco de sinal na linha (s), quando a volta tem um (erro 3) — o tempo dela não é confiável
        fora: voltas.filter((v) => v.descarte).map((v) => ({
          n: v.n,
          motivo: v.descarte,
          trechosValem: v.trechosValem,
          trechosDesde: v.trechosDesde || 0,
          buracoS: v.buracoIniS != null || v.buracoFimS != null ? Math.max(v.buracoIniS || 0, v.buracoFimS || 0) : null
        }))
      };
      let atual = null;
      if (inicioVoltaT != null && agora) {
        const parciais = [];
        let antes = inicioVoltaT;
        for (const c of cruzSetorT) {
          parciais.push(r3((c - antes) / 1e3));
          antes = c;
        }
        let ini = inicioVoltaT;
        const trechosFeitos = trechos.length ? cruzTrechoT.map((c, i) => {
          const m = trechoMedidas[i] || {}, d = (c - ini) / 1e3;
          ini = c;
          return {
            tempoS: r3(d),
            kmhEntrada: m.kmhEntrada != null ? r13(m.kmhEntrada) : null,
            kmhMin: m.kmhMin != null ? r13(m.kmhMin) : null,
            minX: m.minX,
            minY: m.minY,
            kmhSaida: m.kmhSaida != null ? r13(m.kmhSaida) : null,
            apiceM: m.apiceM != null ? r13(m.apiceM) : null
          };
        }) : null;
        const mAgora = trechos.length ? trechoMedidas[cruzTrechoT.length] : null;
        atual = {
          n: voltaN,
          decorridoS: r3((agora.t - inicioVoltaT) / 1e3),
          setoresS: parciais,
          setorAtual: parciais.length + 1,
          trechoAtual: trechos.length ? cruzTrechoT.length + 1 : null,
          trechos: trechosFeitos,
          apiceAgoraM: mAgora && mAgora.apiceM != null ? r13(mAgora.apiceM) : null,
          // passagem do trecho em curso, ao vivo (Flávio 28/10, item 3 de p1fast-tv-quadro-melhorias-1425): km/h ao cruzar
          // a entrada e a menor até agora — as MESMAS medidas que viram volta.trechos[i] quando o carro sai
          trechoAgora: mAgora ? {
            kmhEntrada: mAgora.kmhEntrada != null ? r13(mAgora.kmhEntrada) : null,
            kmhMin: mAgora.kmhMin != null ? r13(mAgora.kmhMin) : null
          } : null
        };
      }
      const perdasValida = ultimaValida && ultimaValida.trechos ? ultimaValida.trechos.map((m, i) => ({ i: i + 1, nome: trechos[i].nome, difS: r3(m.tempoS - melhoresValidos[i]) })).filter((x) => x.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3) : [];
      return {
        fresco,
        agora,
        // parada em curso (box): desde quando, há quantos segundos (até o último ponto) e se já contou
        parado: paradoDesdeT != null && agora ? { desdeT: paradoDesdeT, s: r13((agora.t - paradoDesdeT) / 1e3), contada: paradaContada } : null,
        // 11/11 (Flávio: «quando ele sai do box para entrar na pista, você bota aquecimento»): depois de uma parada contada,
        // até fechar a 1ª volta sem parada dentro — a MESMA marca que carimba a volta 'aquecimento' (aquecerProxima)
        saidaDoBox: aquecerProxima,
        kmSessao: r3(kmSessaoM / 1e3),
        nSetores,
        // opção guardarVoltas: o perfil da volta em curso (a faixa da volta inteira na TV compara com a melhor)
        perfilAtual: guardarVoltas && inicioVoltaT != null ? perfilVolta : null,
        perfilAntesDaLinha: guardarVoltas ? perfilAntes : null,
        // opção guardarVoltas: o ponto do carro agora (formato do perfil), já antes da 1ª chegada — por referência, ver pontoAgora
        pontoAgora: guardarVoltas && temPontoAgora ? pontoAgora : null,
        voltas: voltas.slice(),
        ultimaVolta: ultima,
        // só voltas válidas (referência única): a melhor, a última que vale e o Δ dela contra a melhor
        melhorVolta: melhorVolta ? { n: melhorVolta.n, tempoS: melhorVolta.tempoS } : null,
        ultimaValidaN: ultimaValida ? ultimaValida.n : null,
        deltaUltimaS: ultimaValida && melhorVolta ? r3(ultimaValida.tempoS - melhorVolta.tempoS) : null,
        melhoresSetores,
        voltaIdealS: idealS,
        referencia,
        voltaAtual: atual,
        trechos: {
          lista: trechos,
          erro: cortes.erro,
          melhoresS: melhoresValidos,
          voltaIdealS: idealValidas,
          perdasUltima: perdasValida,
          validas: {
            melhoresS: melhoresValidos,
            voltaIdealS: idealValidas,
            ultimaN: ultimaValida ? ultimaValida.n : null,
            ultimaTrechos: ultimaValida ? ultimaValida.trechos : null,
            perdasUltima: perdasValida,
            descartadas: voltas.filter((v) => v.descarte).map((v) => ({ n: v.n, motivo: v.descarte }))
          }
        },
        mapa: { volta: rastroVolta, ultima: rastroUltima, freadas: freadasMapa.snapshot() },
        circuloG: {
          vivo: agora && agora.gLong != null ? { l: agora.gLong, a: agora.gLat, zeroOk: agora.zeroOk } : null,
          rastro: gRastro.map((p) => ({ l: p.l, a: p.a })),
          volta: gVolta,
          ultima: gUltima,
          picosVolta: picosVolta.n ? { ...picosVolta } : null,
          picosUltima,
          lado: ladoG.estado()
          // 08/11: { sinal +1 certo / −1 veio trocado / 0 aprendendo, leituras, concordancia }
        },
        pancadas: {
          temGVert: viuGVert,
          leituras: gVertLeituras,
          leiturasAcima: gVertAcima,
          total: pancadas.length,
          volta: pancadas.filter((p) => p.n === voltaN && p.x != null).map((p) => ({ x: p.x, y: p.y, g: p.g })),
          ultima: ultima ? pancadas.filter((p) => p.n === ultima.n && p.x != null).map((p) => ({ x: p.x, y: p.y, g: p.g })) : [],
          lugaresRepetidos: lugaresDaSessao(),
          lugarM: LUGAR_M,
          voltaMedidaM
          // erro 7: a régua do «mesmo lugar» e a volta medida que a converte
        },
        consistencia: consistenciaDe(validas, nSetores),
        trocas: {
          provavel: true,
          total: trocas.length,
          volta: trocas.filter((tr) => tr.n === voltaN && tr.x != null).map((tr) => ({ x: tr.x, y: tr.y, kmh: tr.kmh, buracoS: tr.buracoS })),
          ultima: ultima ? trocas.filter((tr) => tr.n === ultima.n && tr.x != null).map((tr) => ({ x: tr.x, y: tr.y, kmh: tr.kmh, buracoS: tr.buracoS })) : []
        },
        traseira: {
          provavel: true,
          aConferir: true,
          // offset do giro no pacote ainda não conferido em gravação
          temGiro: viuGiro,
          sinalAprendido: detTraseira.sinal() !== 0,
          total: traseiras.length,
          volta: traseiras.filter((e) => e.n === voltaN && e.x != null).map((e) => ({ x: e.x, y: e.y, excessoDps: e.excessoDps })),
          ultima: ultima ? traseiras.filter((e) => e.n === ultima.n && e.x != null).map((e) => ({ x: e.x, y: e.y, excessoDps: e.excessoDps })) : []
        }
      };
    }
    function pontosAceitos() {
      return aceitos;
    }
    return { feedGps, snapshot, pontosAceitos, _fracChegada: fracChegada };
  }

  // web/command-box/cerebro/trecho-dourado.js
  var OURO_S = 7;
  var r14 = (x) => Math.round(x * 10) / 10;
  var r32 = (x) => Math.round(x * 1e3) / 1e3;
  var mod12 = (x) => (x % 1 + 1) % 1;
  function recordeDoTrecho(s, janelaS) {
    const va = s && s.voltaAtual;
    const feitos = va ? va.trechos : null;
    const melhores = s && s.trechos && s.trechos.validas ? s.trechos.validas.melhoresS : null;
    if (!feitos || !feitos.length || !melhores || va.decorridoS == null) return null;
    const j = feitos.length - 1, mj = melhores[j];
    const desdeS = va.decorridoS - feitos.reduce((a, x) => a + x.tempoS, 0);
    if (!(mj != null && feitos[j].tempoS < mj && desdeS >= 0 && desdeS <= janelaS)) return null;
    const lista = s.trechos && s.trechos.lista || [];
    return { trecho: j + 1, nome: lista[j] ? lista[j].nome : null, ganhouS: r32(mj - feitos[j].tempoS), desdeS: r14(desdeS) };
  }
  var CUM = [0];
  for (let i = 1; i < POLILINHA.length; i++) {
    CUM.push(CUM[i - 1] + Math.hypot(POLILINHA[i][0] - POLILINHA[i - 1][0], POLILINHA[i][1] - POLILINHA[i - 1][1]));
  }
  var TOTAL = CUM[CUM.length - 1] || 1;
  function pontoEm(f) {
    const alvo = mod12(f) * TOTAL;
    let lo = 1, hi = CUM.length - 1;
    while (lo < hi) {
      const m = lo + hi >> 1;
      if (CUM[m] < alvo) lo = m + 1;
      else hi = m;
    }
    const a = POLILINHA[lo - 1], b = POLILINHA[lo], seg = CUM[lo] - CUM[lo - 1] || 1, t = (alvo - CUM[lo - 1]) / seg;
    return [r14(a[0] + (b[0] - a[0]) * t), r14(a[1] + (b[1] - a[1]) * t)];
  }
  function linhaDoTrecho(tr, fracChegada, sentido = 1) {
    if (!tr || typeof tr.de !== "number" || typeof tr.ate !== "number" || typeof fracChegada !== "number") return null;
    const vol = mod12(tr.ate - tr.de) || (tr.ate > tr.de ? 1 : 0);
    if (!(vol > 0)) return null;
    const passo = 3 / TOTAL;
    const n = Math.max(2, Math.ceil(vol / passo) + 1);
    const out = [];
    for (let k = 0; k < n; k++) {
      const p = tr.de + vol * k / (n - 1);
      out.push(pontoEm(fracChegada + sentido * p));
    }
    return out;
  }

  // web/command-box/cerebro/cerebro-tv-sinal.js
  var AO_VIVO_MS = 3e3;
  var JANELA_RELOGIO_MS = 10 * 60 * 1e3;
  var RECIBO_MAX_AMOSTRAS = 2e3;
  function pontoBom(p) {
    if (!p || typeof p.lat !== "number" || typeof p.lng !== "number" || !isFinite(p.lat) || !isFinite(p.lng)) return false;
    if (p.lat === 0) return false;
    if (p.fix != null && !(p.fix >= 3)) return false;
    return true;
  }
  function resumo(lista) {
    if (!lista.length) return null;
    const v = lista.slice().sort((a, b) => a - b);
    const meio2 = v.length >> 1;
    const med = v.length % 2 ? v[meio2] : (v[meio2 - 1] + v[meio2]) / 2;
    return { min: Math.round(v[0]), mediana: Math.round(med), max: Math.round(v[v.length - 1]) };
  }
  function haQuanto(ms) {
    const s = Math.max(0, Math.round(ms / 1e3));
    if (s < 60) return s + " s";
    const m = Math.floor(s / 60);
    return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + m % 60 + " min";
  }
  function criarSinalTv({ aoVivoMs = AO_VIVO_MS, janelaRelogioMs = JANELA_RELOGIO_MS } = {}) {
    const fila = [];
    let conexao = "off";
    let chegadaQualquer = null, satsQualquer = null;
    let bom = null;
    let velho = null;
    let jan = { desde: null, recebidos: 0, bons: 0, abs: [], rel: [] };
    function offset(chegada) {
      while (fila.length && fila[0].chegada < chegada - janelaRelogioMs) fila.shift();
      return fila.length ? fila[0].dif : null;
    }
    return {
      /** Ponto do canal chegou na TV em `agora` (ms, relógio da TV). Devolve { bom, maisNovo }. */
      chegou(p, agora) {
        if (!p) return { bom: false, maisNovo: false };
        chegadaQualquer = agora;
        if (jan.desde == null) jan.desde = agora;
        jan.recebidos += 1;
        if (typeof p.numSV === "number") satsQualquer = p.numSV;
        if (!pontoBom(p)) return { bom: false, maisNovo: false };
        const tw = typeof p.tWall === "number" && isFinite(p.tWall) ? p.tWall : null;
        let atrasoMs = 0;
        if (tw != null) {
          const dif = agora - tw;
          while (fila.length && fila[fila.length - 1].dif >= dif) fila.pop();
          fila.push({ chegada: agora, dif });
          atrasoMs = Math.max(0, dif - offset(agora));
        }
        const atrasoAbsMs = tw != null && p.relogio === "gps" ? agora - tw : null;
        jan.bons += 1;
        if (jan.rel.length < RECIBO_MAX_AMOSTRAS) jan.rel.push(atrasoMs);
        if (atrasoAbsMs != null && jan.abs.length < RECIBO_MAX_AMOSTRAS) jan.abs.push(atrasoAbsMs);
        const twBom = bom ? typeof bom.p.tWall === "number" ? bom.p.tWall : null : null;
        const maisNovo = !bom || tw == null || twBom == null || tw > twBom;
        if (maisNovo) bom = { p, chegada: agora, atrasoMs, atrasoAbsMs };
        else velho = { chegada: agora, atrasoMs };
        return { bom: true, maisNovo };
      },
      /** Estado da ponte: 'off' | 'connecting' | 'online' | 'error' | 'sem-ponte' (o módulo nem carregou). */
      conexao(s) {
        if (typeof s === "string") conexao = s;
      },
      ultimoBom() {
        return bom ? bom.p : null;
      },
      estado,
      /** Recibo da janela (item 3): o que chegou desde o recibo anterior; null = nada chegou (não manda vazio). */
      recibo(agora) {
        if (!jan.recebidos) return null;
        const r = {
          versao: 1,
          tvMs: agora,
          desdeMs: jan.desde,
          recebidos: jan.recebidos,
          pontos: jan.bons,
          pontosGps: jan.abs.length,
          atrasoAbsMs: resumo(jan.abs),
          atrasoRelMs: resumo(jan.rel),
          ultimoTWall: bom && typeof bom.p.tWall === "number" ? bom.p.tWall : null,
          estado: estado(agora).codigo
        };
        jan = { desde: null, recebidos: 0, bons: 0, abs: [], rel: [] };
        return r;
      }
    };
    function estado(agora) {
      const desdeBom = bom ? agora - bom.chegada : null;
      const desdeQualquer = chegadaQualquer != null ? agora - chegadaQualquer : null;
      const sats = bom && typeof bom.p.numSV === "number" ? bom.p.numSV : satsQualquer;
      const r = (codigo, texto, classe, extra) => Object.assign({
        codigo,
        texto,
        classe,
        temDado: false,
        sats: null,
        atrasoS: null,
        atrasoAbsMs: null,
        semSinalS: desdeQualquer != null ? Math.round(desdeQualquer / 1e3) : null
      }, extra || {});
      if (conexao === "sem-ponte" || conexao === "error") {
        return r("sem-conexao", "SEM CONEXÃO COM A NUVEM" + (desdeBom != null ? " · último dado há " + haQuanto(desdeBom) : ""), "cb-err");
      }
      if (desdeQualquer == null) {
        return conexao === "online" ? r("aguardando", "AGUARDANDO O CARRO", "cb-wait") : r("conectando", "CONECTANDO À NUVEM…", "cb-wait");
      }
      if (desdeBom != null && desdeBom <= aoVivoMs) {
        if (bom.atrasoMs <= aoVivoMs) return r("ao-vivo", "AO VIVO", "cb-on", { temDado: true, sats, atrasoS: 0, atrasoAbsMs: bom.atrasoAbsMs });
        const s = Math.round(bom.atrasoMs / 1e3);
        return r("atrasado", "ATRASADO " + haQuanto(bom.atrasoMs), "cb-wait", { temDado: true, sats, atrasoS: s, atrasoAbsMs: bom.atrasoAbsMs });
      }
      if (velho && agora - velho.chegada <= aoVivoMs && desdeQualquer <= aoVivoMs) {
        return r(
          "atrasado",
          "ATRASADO " + haQuanto(velho.atrasoMs) + " · fila do notebook",
          "cb-wait",
          { sats, atrasoS: Math.round(velho.atrasoMs / 1e3) }
        );
      }
      if (desdeQualquer <= aoVivoMs) {
        return r("sem-posicao", "GPS SEM POSIÇÃO" + (satsQualquer != null ? " · " + satsQualquer + " satélites" : ""), "cb-wait");
      }
      return r("sem-sinal", "SEM SINAL HÁ " + haQuanto(desdeQualquer), "cb-err");
    }
  }

  // web/command-box/cerebro/hora-do-gps.js
  var OFFSET_PAYLOAD = 6;
  var VALIDADE_OK = 7;
  var CONFIRMACAO_DISPONIVEL = 32;
  var DATA_HORA_CONFIRMADAS = 192;
  function num(v) {
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  }
  function byteDe(hex, i) {
    const b = parseInt(hex.substr(i * 2, 2), 16);
    return Number.isNaN(b) ? null : b;
  }
  function utcDoRawHex(hex) {
    if (typeof hex !== "string" || hex.length < (OFFSET_PAYLOAD + 23) * 2) return null;
    const o = OFFSET_PAYLOAD;
    const b = (k) => byteDe(hex, o + k);
    if (byteDe(hex, 0) !== 181 || byteDe(hex, 1) !== 98) return null;
    const val = b(11);
    if (val == null || (val & VALIDADE_OK) !== VALIDADE_OK) return null;
    const conf = b(22);
    if (conf == null || conf & CONFIRMACAO_DISPONIVEL && (conf & DATA_HORA_CONFIRMADAS) !== DATA_HORA_CONFIRMADAS) return null;
    const ano = b(4) | b(5) << 8, mes = b(6), dia = b(7), h = b(8), mi = b(9), s = b(10);
    let nano = b(16) | b(17) << 8 | b(18) << 16 | b(19) << 24;
    if ([ano, mes, dia, h, mi, s].some((x) => x == null || Number.isNaN(x))) return null;
    if (ano < 2020 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31 || h > 23 || mi > 59 || s > 59) return null;
    if (nano < -1e9 || nano > 1e9) return null;
    const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
    if (dia > diasNoMes) return null;
    const r = nano / 1e6;
    return Date.UTC(ano, mes - 1, dia, h, mi, s) + (r >= 0 ? Math.floor(r + 0.5) : -Math.floor(-r + 0.5));
  }
  function tipoDe(l) {
    return l && (l.Tipo ?? l.tipo);
  }
  function twallDe(l) {
    return l ? num(l.TWall ?? l.tWall ?? (l.Dados && l.Dados.tWall)) : null;
  }
  function eventoRelogio(l) {
    if (!l || tipoDe(l) !== "evento") return null;
    const d = l.Dados && typeof l.Dados === "object" ? l.Dados : null;
    return d && d.nome === "relogio" && d.dados && typeof d.dados === "object" ? d.dados : null;
  }
  function relogioDaGravacao(linhas) {
    let ev = null, seqGps = null, abriuNoNotebook = false, viuEvento = false;
    const difs = [];
    for (const l of linhas || []) {
      const e = eventoRelogio(l);
      if (e && !viuEvento) {
        viuEvento = true;
        abriuNoNotebook = e.fonte !== "gps";
      }
      if (e && !ev && e.fonte === "gps" && num(e.diferencaMs) != null) {
        ev = e;
        seqGps = num(l.Seq);
      }
      if (tipoDe(l) === "gps" && l.RawHex) {
        const u = utcDoRawHex(l.RawHex), t = twallDe(l);
        if (u != null && t != null) difs.push(u - t);
      }
    }
    if (viuEvento) {
      return {
        epoca: "nova",
        fonte: ev ? "gps" : "notebook",
        difMs: ev ? num(ev.diferencaMs) : null,
        pontosComUtc: difs.length,
        seqGps: ev && abriuNoNotebook ? seqGps : null
      };
    }
    if (!difs.length) return { epoca: "antiga", fonte: "notebook", difMs: null, pontosComUtc: 0 };
    difs.sort((a, b) => a - b);
    const m = difs.length >> 1;
    const med = difs.length % 2 ? difs[m] : Math.round((difs[m - 1] + difs[m]) / 2);
    return { epoca: "antiga", fonte: "gps", difMs: med, pontosComUtc: difs.length };
  }
  function horaDaLinha(l, rel) {
    const t = twallDe(l);
    if (!rel) return t;
    if (rel.epoca === "nova") {
      const s = l ? num(l.Seq) : null;
      return t != null && rel.seqGps != null && s != null && s < rel.seqGps ? t + (rel.difMs || 0) : t;
    }
    if (tipoDe(l) === "gps" && l.RawHex) {
      const u = utcDoRawHex(l.RawHex);
      if (u != null) return u;
    }
    return t == null ? null : t + (rel.difMs || 0);
  }
  function temCarimboDaGravacao(l) {
    return !!l && typeof l === "object" && l.TWall != null;
  }

  // web/command-box/cerebro/cerebro-pagina-volta.js
  var KMH_MIN_CONFERIR = 15;
  var RAZAO_LEITOR_ANTIGO = 3.6;
  function r15(v) {
    return Math.round(v * 10) / 10;
  }
  function r33(v) {
    return Math.round(v * 1e3) / 1e3;
  }
  function distM2(a, b) {
    const kLat = M_POR_GRAU_LAT, kLng = mPorGrauLng(a.lat);
    return Math.hypot((b.lat - a.lat) * kLat, (b.lng - a.lng) * kLng);
  }
  function num2(v) {
    return typeof v === "number" && Number.isFinite(v) ? v : null;
  }
  function pontosDaGravacao(linhas, rel = relogioDaGravacao(linhas)) {
    const out = [];
    for (const l of linhas || []) {
      if (!l || typeof l !== "object") continue;
      const tipo = l.Tipo ?? l.tipo;
      if (tipo != null && tipo !== "gps") continue;
      const d = l.Dados && typeof l.Dados === "object" ? l.Dados : l;
      const lat = num2(d.lat), lng = num2(d.lng ?? d.lon), t = num2(horaDaLinha(l, rel) ?? (d === l ? l.t : null));
      if (lat == null || lng == null || t == null) continue;
      out.push({
        lat,
        lng,
        t,
        kmh: num2(d.kmh),
        fix: num2(d.fix),
        hacc: num2(d.hacc ?? d.accM),
        gLong: num2(d.gLong),
        gLat: num2(d.gLat),
        zeroOk: d.zeroOk === true,
        // erro 9 (07/11): pancada vertical e giro da traseira seguem para o replay (sem eles, Suspensão e traseira somem no
        // estudo de outro dia); gravação antiga sem os dois → null, e o cérebro diz «sem gVert» em vez de «pista lisa»
        gVert: num2(d.gVert),
        giroZ: num2(d.giroZ),
        source: typeof d.source === "string" ? d.source : "racebox"
      });
    }
    out.sort((a, b) => a.t - b.t);
    const vistos = /* @__PURE__ */ new Set();
    return out.filter((p) => {
      const k = p.t + "|" + p.lat + "|" + p.lng + "|" + p.kmh;
      if (vistos.has(k)) return false;
      vistos.add(k);
      return true;
    });
  }
  function conferirKmh(pontos) {
    const c = criarConferenciaKmh();
    for (const p of pontos) c.somar(p);
    return c.resultado();
  }
  function criarConferenciaKmh() {
    const razoes = [];
    let ini = null, ant = null, dist = 0, somaK = 0, nK = 0;
    function razaoAte(fim) {
      const dt = (fim.t - ini.t) / 1e3;
      if (dt >= 0.8 && dt <= 1.5 && nK > 0) {
        const kmhDist = msParaKmh(dist / dt);
        if (kmhDist >= KMH_MIN_CONFERIR) return somaK / nK / kmhDist;
      }
      return null;
    }
    return {
      somar(p) {
        if (ini == null) {
          ini = p;
          ant = p;
          return;
        }
        dist += distM2(ant, p);
        if (ant.kmh != null) {
          somaK += ant.kmh;
          nK++;
        }
        ant = p;
        if (p.t - ini.t >= 1e3) {
          const r = razaoAte(p);
          if (r != null) razoes.push(r);
          ini = p;
          dist = 0;
          somaK = 0;
          nK = 0;
        }
      },
      resultado() {
        const todas = razoes.slice();
        if (ini != null && ant !== ini) {
          const r = razaoAte(ant);
          if (r != null) todas.push(r);
        }
        return conclusaoKmh(todas);
      }
    };
  }
  function conclusaoKmh(razoes) {
    if (razoes.length < 10) return { razao: null, janelas: razoes.length, fator: 1, aviso: null };
    razoes.sort((a, b) => a - b);
    const razao = r33(razoes[Math.floor(razoes.length / 2)]);
    if (Math.abs(razao - RAZAO_LEITOR_ANTIGO) < 0.3) {
      return {
        razao,
        janelas: razoes.length,
        fator: 1 / RAZAO_LEITOR_ANTIGO,
        aviso: "A velocidade desta gravação veio 3,6× maior (leitor antigo do RaceBox) — corrigida pela distância andada."
      };
    }
    if (Math.abs(razao - 1) > 0.15) {
      return {
        razao,
        janelas: razoes.length,
        fator: 1,
        aviso: "A velocidade gravada não bate com a distância andada (razão " + String(razao).replace(".", ",") + ") — conferir o aparelho."
      };
    }
    return { razao, janelas: razoes.length, fator: 1, aviso: null };
  }
  function montarPaginaVolta(linhas, opts = {}) {
    const crus = pontosDaGravacao(linhas);
    const kmh = conferirKmh(crus);
    const pontos = kmh.fator === 1 ? crus : crus.map((p) => p.kmh == null ? p : { ...p, kmh: p.kmh * kmh.fator });
    const { transmissaoAcabou = true, ...optsCerebro } = opts;
    const cerebro2 = criarCerebroGpsTv({ ...optsCerebro, guardarVoltas: true });
    let aceitos = 0, kmhMax = null, temG = false;
    for (const p of pontos) {
      if (cerebro2.feedGps({ ...p, tWall: p.t })) {
        aceitos++;
        if (p.kmh != null && (kmhMax == null || p.kmh > kmhMax)) kmhMax = p.kmh;
        if (p.zeroOk && p.gLong != null) temG = true;
      }
    }
    const ultT = crus.length ? crus[crus.length - 1].t : null;
    const snap = cerebro2.snapshot(ultT == null ? null : transmissaoAcabou ? ultT + SEM_DADO_MS + 1 : ultT);
    return paginaDoSnapshot(snap, {
      inicioT: crus.length ? crus[0].t : null,
      fimT: crus.length ? crus[crus.length - 1].t : null,
      duracaoS: crus.length ? r15((crus[crus.length - 1].t - crus[0].t) / 1e3) : 0,
      nPontos: crus.length,
      nAceitos: aceitos,
      kmhMax: kmhMax != null ? r15(kmhMax) : null,
      temG,
      kmhRazao: kmh.razao,
      kmhFator: kmh.fator === 1 ? 1 : r33(kmh.fator),
      avisoKmh: kmh.aviso
    });
  }
  function faixaKmh(perfil, memo3) {
    const guardada = memo3 ? memo3.get(perfil) : null;
    if (guardada) return guardada;
    let vMax = null, vMin = null;
    for (const s of perfil) {
      if (s.kmh == null) continue;
      if (vMax == null || s.kmh > vMax) vMax = s.kmh;
      if (vMin == null || s.kmh < vMin) vMin = s.kmh;
    }
    const f = { vMax, vMin };
    if (memo3) memo3.set(perfil, f);
    return f;
  }
  function paginaDoSnapshot(snap, sessao, memo3) {
    const voltas = snap.voltas.map((v) => {
      const { vMax, vMin } = faixaKmh(v.perfil, memo3);
      return {
        n: v.n,
        inicioT: v.inicioT ?? null,
        fimT: v.fimT ?? null,
        descarte: v.descarte || null,
        tempoS: v.tempoS,
        setoresS: v.setoresS,
        distM: v.distM,
        kmhMax: vMax != null ? r15(vMax) : null,
        kmhMin: vMin != null ? r15(vMin) : null,
        picosG: v.picosG ? {
          freioMax: v.picosG.freioMax,
          acelMax: v.picosG.acelMax,
          latMax: v.picosG.latMax,
          combinadoMax: v.picosG.combinadoMax != null ? r33(v.picosG.combinadoMax) : null
        } : null,
        melhor: snap.melhorVolta != null && snap.melhorVolta.n === v.n,
        deltaMelhorS: snap.melhorVolta ? r33(v.tempoS - snap.melhorVolta.tempoS) : null,
        trechos: v.trechos || null,
        rastro: v.rastro,
        perfil: v.perfil
      };
    });
    return {
      sessao,
      nSetores: snap.nSetores,
      voltas,
      melhorVolta: snap.melhorVolta,
      melhoresSetores: snap.melhoresSetores,
      voltaIdealS: snap.voltaIdealS,
      trechos: snap.trechos
    };
  }
  var finitoOuNada = (v) => typeof v !== "number" || Number.isFinite(v);
  function motivoPontoFora(g) {
    if (!g || typeof g !== "object") return "ponto sem formato";
    const tipo = g.Tipo ?? g.tipo;
    if (tipo != null && tipo !== "gps") return "tipo " + tipo;
    if (g.Dados && typeof g.Dados === "object") return "ponto com Dados (linha do .jsonl)";
    if (temCarimboDaGravacao(g)) return "ponto com o carimbo da gravação (linha do .jsonl)";
    if (g.tWall != null ? num2(g.tWall) == null : num2(g.t) == null) return g.tWall != null ? "tWall não é número" : "sem tWall nem t";
    if (num2(g.lat) == null) return "lat não é número";
    if (!(num2(g.lng) != null || g.lng == null && num2(g.lon) != null)) return "lng/lon não é número";
    if (!finitoOuNada(g.kmh) || !finitoOuNada(g.gLong) || !finitoOuNada(g.gLat)) return "kmh ou G não finito";
    const precCerebro = g.accM != null ? g.accM : g.hacc;
    const precPagina = num2(g.hacc ?? g.accM);
    if (!(precCerebro == null ? precPagina == null : precCerebro === precPagina)) return "precisão lida diferente (accM × hacc)";
    return null;
  }
  function criarPaginaAoVivo() {
    const memo3 = /* @__PURE__ */ new WeakMap();
    let vistos = null, lidos = 0, conf = null, kmhMax = null, temG = false, iniT = null, fimT = null, fora = null;
    let caminho = { aoVivo: false, motivo: "nenhuma leitura" };
    function zerar(aceitos) {
      vistos = aceitos;
      lidos = 0;
      conf = criarConferenciaKmh();
      kmhMax = null;
      temG = false;
      iniT = null;
      fimT = null;
      fora = null;
    }
    return {
      ler(cerebro2, o = {}) {
        const { transmissaoAcabou = true } = o;
        const aceitos = cerebro2 && typeof cerebro2.pontosAceitos === "function" ? cerebro2.pontosAceitos() : [];
        if (aceitos !== vistos || aceitos.length < lidos) zerar(aceitos);
        const antigo = (motivo) => {
          caminho = { aoVivo: false, motivo };
          return montarPaginaVolta(aceitos, { transmissaoAcabou });
        };
        for (; lidos < aceitos.length && !fora; lidos++) {
          const g = aceitos[lidos];
          const m = motivoPontoFora(g);
          if (m) {
            fora = m + " (ponto " + (lidos + 1) + ")";
            break;
          }
          const kmh2 = num2(g.kmh), tg = g.tWall != null ? g.tWall : g.t;
          conf.somar({ t: tg, lat: g.lat, lng: g.lng != null ? g.lng : g.lon, kmh: kmh2 });
          if (kmh2 != null && (kmhMax == null || kmh2 > kmhMax)) kmhMax = kmh2;
          if (g.zeroOk === true && num2(g.gLong) != null) temG = true;
          if (iniT == null) iniT = tg;
          fimT = tg;
        }
        if (fora) return antigo(fora);
        if (!aceitos.length) return antigo("nenhum ponto aceito");
        const kmh = conf.resultado();
        if (kmh.fator !== 1) return antigo("velocidade corrigida pela distância (fator " + r33(kmh.fator) + ")");
        const snap = cerebro2.snapshot(fimT);
        if (!snap.agora || snap.agora.t !== fimT) return antigo("snapshot não está no último ponto aceito");
        if (snap.voltas.some((v) => !Array.isArray(v.perfil))) return antigo("volta sem perfil (cérebro sem guardarVoltas)");
        if (transmissaoAcabou && snap.parado && !snap.parado.contada) return antigo("transmissão acabou com parada não contada");
        caminho = { aoVivo: true, motivo: null };
        return paginaDoSnapshot(snap, {
          inicioT: iniT,
          fimT,
          duracaoS: r15((fimT - iniT) / 1e3),
          nPontos: aceitos.length,
          nAceitos: aceitos.length,
          kmhMax: kmhMax != null ? r15(kmhMax) : null,
          temG,
          kmhRazao: kmh.razao,
          kmhFator: 1,
          avisoKmh: kmh.aviso
        }, memo3);
      },
      /** Por onde saiu a última página (régua e medição): ao vivo, ou o caminho antigo e por quê. */
      caminho() {
        return { ...caminho };
      }
    };
  }

  // web/command-box/cerebro/velocidades-extremas.js
  var r16 = (x) => Math.round(x * 10) / 10;
  var num3 = (v) => typeof v === "number" && isFinite(v) ? v : null;
  var FOLGA_REDUCAO_KMH = 5;
  function faixaDaVolta(v, memo3) {
    if (!v || !Array.isArray(v.perfil) || !v.perfil.length) return null;
    const { vMax, vMin } = faixaKmh(v.perfil, memo3);
    return vMax == null ? null : { max: r16(vMax), min: r16(vMin) };
  }
  function faixaEmCurso(perfil, curvas) {
    if (!Array.isArray(perfil) || !perfil.length || !Array.isArray(curvas) || !curvas.length) return null;
    let max = null, min = null, pico = null;
    for (const q of perfil) {
      const k = num3(q && q.kmh);
      if (k == null) continue;
      if (max == null || k > max) max = k;
      if (pico == null || k > pico) pico = k;
      const p = num3(q.p);
      if (k > pico - FOLGA_REDUCAO_KMH || p == null || !curvas.some((c) => p >= c.de && p <= c.ate)) continue;
      if (min == null || k < min) min = k;
    }
    return max == null ? null : { max, min };
  }
  function entrouNoBox(v, curvas) {
    if (!v || !Array.isArray(v.perfil) || !Array.isArray(curvas) || !curvas.length) return false;
    const fim = Math.max(...curvas.map((c) => c.ate));
    let lento = null;
    for (const q of v.perfil) {
      const k = num3(q && q.kmh);
      if (k != null && (lento == null || k < lento.k)) lento = { k, p: num3(q.p) };
    }
    return !!lento && lento.p != null && lento.p > fim;
  }
  function velocidadesExtremas({ voltas = [], melhor = null, historico, memo: memo3, emCurso = null, antesDaLinha = null, curvas = null } = {}) {
    let max = null, min = null, n = 0;
    const somar = (a, b) => {
      a = num3(a);
      b = num3(b);
      if (a == null || b == null) return;
      n++;
      if (max == null || a > max) max = a;
      if (min == null || b < min) min = b;
    };
    const lido = !!(historico && Array.isArray(historico.voltas));
    if (lido) {
      for (const v of historico.voltas) if (!v.descarte) somar(v.kmhMax, v.kmhMin);
    }
    const foraDaConta = (v) => !!v.descarte || entrouNoBox(v, curvas);
    for (const v of voltas) {
      if (foraDaConta(v)) continue;
      const f = faixaDaVolta(v, memo3);
      if (f) somar(f.max, f.min);
    }
    let parcial = false;
    const somarParcial = (f) => {
      if (!f) return;
      parcial = true;
      if (max == null || f.max > max) max = f.max;
      if (f.min != null && (min == null || f.min < min)) min = f.min;
    };
    if (Array.isArray(curvas) && curvas.length) {
      if (!n) {
        somarParcial(faixaEmCurso(antesDaLinha, curvas));
        for (const v of voltas) if (foraDaConta(v)) somarParcial(faixaEmCurso(v.perfil, curvas));
      }
      somarParcial(faixaEmCurso(emCurso, curvas));
    }
    const reg = lido && historico.regulagem ? historico.regulagem : null;
    const fm = melhor ? faixaDaVolta(melhor, memo3) : null;
    return {
      todas: n || parcial ? { max: r16(max), min: min == null ? null : r16(min), nVoltas: n } : null,
      base: !lido ? "sessao" : reg ? "regulagem" : "carro",
      regulagem: reg ? { nome: reg.nome || null, desde: reg.desde || null } : null,
      melhor: fm ? { n: melhor.n, max: fm.max, min: fm.min } : null
    };
  }

  // web/command-box/cerebro/volta-sozinha.js
  var MESMA_VOLTA_MS = 2e3;
  var DESVIO_TRECHO_BOX2 = 0.08;
  var r34 = (v) => Math.round(v * 1e3) / 1e3;
  var num4 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  function mediana2(xs) {
    const s = xs.filter((x) => x != null).sort((a, b) => a - b);
    if (!s.length) return null;
    const m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }
  function motivoInvalida(v) {
    if (v.entradaBox) return "entrou no box";
    if (v.descarte === "aquecimento") return "volta de aquecimento";
    if (v.descarte === "resfriamento") return "volta de resfriamento";
    if (v.descarte === "parada") return "parou no box durante a volta";
    return v.descarte ? String(v.descarte) : null;
  }
  function resumoDoDia(pacotes) {
    const lista = [];
    for (const p of pacotes || []) for (const v of p && p.voltas || []) lista.push({ g: p.gravacao, v, nomes: p.trechosNomes || [] });
    lista.sort((a, b) => (a.v.inicioT ?? 0) - (b.v.inicioT ?? 0));
    const nomes = (lista.find((x) => x.nomes.length) || { nomes: [] }).nomes;
    const nT = nomes.length;
    const valem = lista.filter((x) => !motivoInvalida(x.v));
    const melhor = valem.reduce((m, x) => m == null || x.v.tempoS < m.v.tempoS ? x : m, null);
    const comTrechos = (x) => Array.isArray(x.v.trechos) && x.v.trechos.length === nT && nT > 0;
    const refs = valem.filter(comTrechos);
    const foraDaIdeal = [];
    const elegiveis = [];
    for (const x of lista) {
      if (!comTrechos(x) || x.v.descarte && !x.v.entradaBox) continue;
      let ate = nT;
      if (x.v.entradaBox) {
        if (!refs.length) ate = 0;
        else {
          for (let i = nT - 1; i >= 0; i--) {
            const med = mediana2(refs.map((r) => r.v.trechos[i].tempoS));
            if (med == null || Math.abs(x.v.trechos[i].tempoS / med - 1) > DESVIO_TRECHO_BOX2) ate = i;
            else break;
          }
        }
        if (ate < nT) foraDaIdeal.push({ gravacao: x.g, n: x.v.n, deTrecho: ate + 1, nomes: nomes.slice(ate) });
      }
      if (ate > 0) elegiveis.push({ ...x, ate });
    }
    const melhorTrecho = nomes.map((nome, i) => {
      let m = null;
      for (const x of elegiveis) {
        if (i >= x.ate) continue;
        const t = x.v.trechos[i].tempoS;
        if (num4(t) != null && (m == null || t < m.tempoS)) m = { i: i + 1, nome, tempoS: t, gravacao: x.g, n: x.v.n, inicioT: x.v.inicioT };
      }
      return m || { i: i + 1, nome, tempoS: null };
    });
    const idealS = nT && melhorTrecho.every((t) => t.tempoS != null) ? r34(melhorTrecho.reduce((s, t) => s + t.tempoS, 0)) : null;
    let perdasDaMelhor = [];
    if (melhor && comTrechos(melhor) && idealS != null) {
      perdasDaMelhor = melhorTrecho.map((t, i) => ({
        i: i + 1,
        nome: t.nome,
        difS: r34(melhor.v.trechos[i].tempoS - t.tempoS),
        quemFez: { gravacao: t.gravacao, n: t.n }
      })).filter((t) => t.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3);
    }
    return {
      nVoltas: lista.length,
      nValem: valem.length,
      voltas: lista.map((x) => ({ gravacao: x.g, n: x.v.n, inicioT: x.v.inicioT, tempoS: x.v.tempoS, motivo: motivoInvalida(x.v) })),
      melhor: melhor ? { gravacao: melhor.g, n: melhor.v.n, inicioT: melhor.v.inicioT, tempoS: melhor.v.tempoS } : null,
      idealS,
      ganhoIdealS: melhor && idealS != null ? r34(melhor.v.tempoS - idealS) : null,
      melhorTrecho,
      perdasDaMelhor,
      foraDaIdeal
    };
  }

  // web/command-box/cerebro/delta-trecho-historico.js
  var r35 = (x) => Math.round(x * 1e3) / 1e3;
  var num5 = (v) => typeof v === "number" && isFinite(v) ? v : null;
  function ultimaCurvaFechada(s) {
    const lista = s && s.trechos && s.trechos.lista || [];
    if (!lista.length) return null;
    const at = s.voltaAtual;
    const feitos = at && Array.isArray(at.trechos) ? at.trechos : [];
    for (let i = Math.min(feitos.length, lista.length) - 1; i >= 0; i--) {
      if (lista[i].tipo === "curva" && num5(feitos[i] && feitos[i].tempoS) != null) {
        return { i, n: at.n, tempoS: feitos[i].tempoS, inicioT: null, daVoltaEmCurso: true };
      }
    }
    const voltas = Array.isArray(s.voltas) ? s.voltas : [];
    for (let k = voltas.length - 1; k >= 0; k--) {
      const v = voltas[k];
      if (!Array.isArray(v.trechos)) continue;
      for (let i = Math.min(v.trechos.length, lista.length) - 1; i >= 0; i--) {
        if (lista[i].tipo === "curva" && num5(v.trechos[i] && v.trechos[i].tempoS) != null) {
          return { i, n: v.n, tempoS: v.trechos[i].tempoS, inicioT: num5(v.inicioT), daVoltaEmCurso: false };
        }
      }
    }
    return null;
  }
  function melhorNoHistorico(historico, nome, inicioT) {
    const pacotes = historico && Array.isArray(historico.pacotes) ? historico.pacotes : null;
    if (!pacotes) return null;
    const limpos = pacotes.map((p) => ({ ...p, voltas: (p.voltas || []).filter((v) => !(inicioT != null && num5(v.inicioT) != null && Math.abs(v.inicioT - inicioT) < MESMA_VOLTA_MS)) }));
    let melhor = null;
    const grupos = /* @__PURE__ */ new Map();
    for (const p of limpos) {
      const chave = JSON.stringify(p.trechosNomes || []);
      if (!grupos.has(chave)) grupos.set(chave, []);
      grupos.get(chave).push(p);
    }
    for (const grupo of grupos.values()) {
      const r = resumoDoDia(grupo);
      const t = (r.melhorTrecho || []).find((m) => m.nome === nome);
      if (t && num5(t.tempoS) != null && (melhor == null || t.tempoS < melhor.tempoS)) {
        melhor = { tempoS: t.tempoS, n: t.n ?? null, gravacao: t.gravacao ?? null };
      }
    }
    return melhor;
  }
  function melhorNaSessao(s, i, semN) {
    let m = null;
    for (const v of Array.isArray(s && s.voltas) ? s.voltas : []) {
      if (v.n === semN || !trechoVale(v, i)) continue;
      const x = num5(v.trechos[i] && v.trechos[i].tempoS);
      if (x != null && (m == null || x < m.tempoS)) m = { tempoS: x, n: v.n };
    }
    return m;
  }
  function deltaDoTrecho(s, historico) {
    const lido = !!(historico && Array.isArray(historico.pacotes));
    const base = !lido ? "sessao" : historico.regulagem ? "regulagem" : "carro";
    const vazio = (motivo, extra = {}) => ({
      ok: false,
      motivo,
      curva: null,
      volta: null,
      tempoS: null,
      melhorS: null,
      deltaS: null,
      melhorDe: null,
      base,
      ...extra
    });
    if (!s) return vazio("aguardando o cérebro");
    const lista = s.trechos && s.trechos.lista || [];
    if (!lista.some((t) => t.tipo === "curva")) return vazio("pista sem curvas cadastradas");
    const p = ultimaCurvaFechada(s);
    if (!p) return vazio("nenhuma curva fechada ainda");
    const tr = lista[p.i];
    const curva = { i: tr.i, nome: tr.nome };
    const h = melhorNoHistorico(historico, tr.nome, p.inicioT);
    const se = melhorNaSessao(s, p.i, p.daVoltaEmCurso ? null : p.n);
    const melhor = h && (!se || h.tempoS <= se.tempoS) ? { ...h, de: "historico" } : se ? { ...se, de: "sessao" } : null;
    const comum = { curva, volta: p.n, tempoS: p.tempoS };
    if (!melhor) return vazio("primeira passagem válida desta curva", comum);
    return {
      ok: true,
      motivo: null,
      ...comum,
      melhorS: melhor.tempoS,
      deltaS: r35(p.tempoS - melhor.tempoS),
      melhorDe: melhor.de,
      base
    };
  }

  // web/command-box/cerebro/cerebro-tv-blocos-gps.js
  var r17 = (x) => Math.round(x * 10) / 10;
  var r22 = (x) => Math.round(x * 100) / 100;
  var r36 = (x) => Math.round(x * 1e3) / 1e3;
  var virg = (x) => String(x).replace(".", ",");
  var TRAIL_G = -0.08;
  var RETOMADA_G = 0.08;
  var ANTES_DA_ENTRADA_M = 150;
  var PONTOS_SERIE = 24;
  var SOLTOU_PROGRESSIVO_S = 0.4;
  var FAIXA_BINS = 200;
  var G_VEL_JANELA_S = 0.4;
  var FAIXA_PONTA_M = 300;
  var FREADA_VOLTA_KMH = 2;
  var FREADA_QUEDA_KMH = 8;
  var FREADA_BORDA_G = -0.12;
  var FAIXA_FINA = 1e3;
  var FAIXA_FINA_BURACO = 3;
  var FASE_MIN_CASAS = 3;
  var LETRA_FASE = { freio: "F", acel: "A", embalo: "R" };
  function fasesDaLinha(g, ate, kmh = null, tm = null) {
    const N = g.length, f = new Array(N).fill(".");
    for (let k = 0; k <= ate && k < N; k++) {
      const v = g[k];
      if (v == null || !Number.isFinite(v)) continue;
      let dv = null;
      const a = Math.max(0, k - 2), b = Math.min(N - 1, k + 2);
      if (kmh && tm && a < b && kmh[a] != null && kmh[b] != null && tm[a] != null && tm[b] != null && tm[b] > tm[a])
        dv = (kmh[b] - kmh[a]) / (tm[b] - tm[a]);
      f[k] = LETRA_FASE[faseDe(v, dv)] || ".";
    }
    for (let i = 0; i < N; ) {
      let j = i;
      while (j + 1 < N && f[j + 1] === f[i]) j++;
      if (f[i] !== "." && j - i + 1 < FASE_MIN_CASAS && i > 0 && f[i - 1] !== ".") for (let k = i; k <= j; k++) f[k] = f[i - 1];
      i = j + 1;
    }
    return f.join("");
  }
  var FAIXA_G_CHEIO = 1.2;
  var ANTERIORES_N = 3;
  var FREOU_NO_PONTO_M = 5;
  var TEMPO_G_TETO_S = 0.5;
  var TEMPO_ACEL_G = 0;
  var NUVEM_G_PASSO = 0.05;
  var NUVEM_G_LIMITE = 1.5;
  var _o = geoParaCommandBox(-15.775, -47.899);
  var _ax = geoParaCommandBox(-15.775, -47.898);
  var _ay = geoParaCommandBox(-15.774, -47.899);
  var MAPA_U_POR_M = (Math.hypot(_ax.x - _o.x, _ax.y - _o.y) / 107.127 + Math.hypot(_ay.x - _o.x, _ay.y - _o.y) / 110.54) / 2;
  var PISTA_LARGURA_M = 12;
  var ASFALTO_MEIA_U = PISTA_LARGURA_M / 2 * MAPA_U_POR_M;
  var POSICAO_LIMITE_M = 11.5;
  var POSICAO_LIMITE_U = POSICAO_LIMITE_M * MAPA_U_POR_M;
  var ESCAPE_MEIA_U = 15;
  var POSICAO_CENTRO_FRAC = 0.05;
  var FANTASMA_JANELA_FRAC = 5e-3;
  var VERDE_S = 4;
  var G0 = 9.80665;
  function recorte(perfil, de, ate, antesM) {
    if (!perfil || !perfil.length) return null;
    const iEnt = perfil.findIndex((q) => q.p >= de);
    if (iEnt < 0) return null;
    const dEnt = perfil[iEnt].d;
    const pts = perfil.filter((q) => q.d >= dEnt - antesM && (q.p < ate || q.d < dEnt) && q.d <= dEnt + 2e3);
    const iSai = pts.findIndex((q) => q.d > dEnt && q.p >= ate);
    const fim = iSai < 0 ? pts : pts.slice(0, iSai + 1);
    return fim.length >= 3 ? { pts: fim, dEnt } : null;
  }
  function medirFrenagem(pts, dEnt) {
    const comG = pts.filter((q) => q.gl != null);
    if (comG.length < 3) return { ok: false, motivo: "sem G do RaceBox" };
    if (!comG.every((q) => q.z === true)) return { ok: false, motivo: "sem o zero do box (G não vale)" };
    let iMin = 0;
    comG.forEach((q, i) => {
      if (q.kmh != null && (comG[iMin].kmh == null || q.kmh < comG[iMin].kmh)) iMin = i;
    });
    let iIni = -1;
    for (let i = 0; i < iMin; i++) if (comG[i].gl < FREIO_G && comG[i + 1] && comG[i + 1].gl < FREIO_G) {
      iIni = i;
      break;
    }
    let iPico = -1;
    for (let i = 0; i <= iMin; i++) if (iPico < 0 || comG[i].gl < comG[iPico].gl) iPico = i;
    const freou = iIni >= 0;
    let soltouS = null, iSoltou = -1;
    if (freou) {
      let iFimPico = iPico;
      for (let i = iPico; i <= iMin; i++) if (comG[i].gl <= comG[iPico].gl * 0.9) iFimPico = i;
      let iSolta = iMin;
      for (let i = iFimPico; i <= iMin; i++) if (comG[i].gl > SOLTOU_G) {
        iSolta = i;
        break;
      }
      soltouS = r22(comG[iSolta].t - comG[iFimPico].t);
      iSoltou = iSolta;
    }
    let iRet = -1;
    for (let i = iMin; i < comG.length; i++) if (comG[i].gl > RETOMADA_G) {
      iRet = i;
      break;
    }
    let pAcel = null;
    for (let i = iMin; i < comG.length; i++) if (pAcel == null || comG[i].gl > pAcel) pAcel = comG[i].gl;
    const gMin = comG[iMin].gl;
    return {
      ok: true,
      freou,
      inicioFreadaM: freou ? r17(comG[iIni].d - dEnt) : null,
      // negativo = antes da linha de entrada
      picoFreioG: freou ? r22(comG[iPico].gl) : null,
      freioNaMinimaG: r22(gMin),
      trail: freou && gMin < TRAIL_G,
      soltou: soltouS == null ? null : soltouS >= SOLTOU_PROGRESSIVO_S ? "progressivo" : "de uma vez",
      soltouS,
      soltouM: iSoltou >= 0 ? r17(comG[iSoltou].d - dEnt) : null,
      // onde tirou o pé do freio (> −0,1 G) ou a mínima
      kmhMin: comG[iMin].kmh,
      minimaM: r17(comG[iMin].d - dEnt),
      retomadaM: iRet >= 0 ? r17(comG[iRet].d - dEnt) : null,
      // onde voltou a acelerar
      picoAcelG: pAcel != null ? r22(pAcel) : null
    };
  }
  function serieDistancia(pts, dEnt, campo, n = PONTOS_SERIE) {
    const v = pts.filter((q) => q[campo] != null);
    if (v.length < 2) return null;
    const d0 = v[0].d, d1 = v[v.length - 1].d;
    if (!(d1 > d0)) return null;
    const out = [];
    let j = 0;
    for (let k = 0; k < n; k++) {
      const d = d0 + (d1 - d0) * k / (n - 1);
      while (j < v.length - 2 && v[j + 1].d < d) j++;
      const a = v[j], b = v[j + 1];
      const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
      out.push({ m: r17(d - dEnt), v: r22(a[campo] + (b[campo] - a[campo]) * f) });
    }
    return out;
  }
  function medirVolta(v, lista) {
    return lista.map((tr) => {
      if (tr.tipo !== "curva" || !v.perfil) return null;
      const rc = recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M);
      if (!rc) return null;
      return {
        frenagem: medirFrenagem(rc.pts, rc.dEnt),
        serieG: serieDistancia(rc.pts, rc.dEnt, "gl"),
        serieKmh: serieDistancia(rc.pts.filter((q) => q.d >= rc.dEnt), rc.dEnt, "kmh")
      };
    });
  }
  function gPelaVelocidade(perfil) {
    const out = new Array(perfil.length).fill(null);
    let a = 0, b = 0;
    for (let i = 0; i < perfil.length; i++) {
      if (perfil[i].kmh == null) continue;
      while (a < i && perfil[i].t - perfil[a + 1].t >= G_VEL_JANELA_S) a++;
      if (b < i) b = i;
      while (b < perfil.length - 1 && perfil[b].t - perfil[i].t < G_VEL_JANELA_S) b++;
      const pa = perfil[a], pb = perfil[b], dt = pb.t - pa.t;
      if (pa.kmh == null || pb.kmh == null || !(dt >= G_VEL_JANELA_S)) continue;
      out[i] = kmhParaMs(pb.kmh - pa.kmh) / dt / G0;
    }
    return out;
  }
  function naVolta(perfil, fechada) {
    const dFim = perfil.length ? perfil[perfil.length - 1].d : 0;
    return (q) => q.p != null && !(q.d < FAIXA_PONTA_M && q.p > 0.5) && !(fechada && q.d > dFim - FAIXA_PONTA_M && q.p < 0.5);
  }
  function zonasDeFreada(perfil, fechada) {
    if (!perfil || !perfil.length) return [];
    const g = gPelaVelocidade(perfil), vale = naVolta(perfil, fechada), out = [];
    const fechar = (iMx2, iMn2, aberta) => {
      const queda = perfil[iMx2].kmh - perfil[iMn2].kmh;
      if (queda < FREADA_QUEDA_KMH) return;
      let a = -1, b = -1, pico = 0;
      for (let i = iMx2; i <= iMn2; i++) {
        if (g[i] == null || !vale(perfil[i]) || g[i] > FREADA_BORDA_G) continue;
        if (a < 0) a = i;
        b = i;
        pico = Math.min(pico, g[i]);
      }
      if (a < 0 || pico > FREIO_G) return;
      out.push({
        de: r36(perfil[a].p),
        ate: r36(perfil[b].p),
        kmhDe: r17(perfil[a].kmh),
        kmhAte: r17(perfil[b].kmh),
        quedaKmh: r17(queda),
        aberta
      });
    };
    let iMx = -1, iMn = -1, caindo = false;
    for (let i = 0; i < perfil.length; i++) {
      const q = perfil[i];
      if (q.kmh == null || !vale(q)) continue;
      if (iMx < 0) {
        iMx = i;
        continue;
      }
      if (!caindo) {
        if (q.kmh >= perfil[iMx].kmh) iMx = i;
        else if (q.kmh < perfil[iMx].kmh - FREADA_VOLTA_KMH) {
          caindo = true;
          iMn = i;
        }
      } else if (q.kmh < perfil[iMn].kmh) iMn = i;
      else if (q.kmh > perfil[iMn].kmh + FREADA_VOLTA_KMH) {
        fechar(iMx, iMn, false);
        caindo = false;
        iMx = i;
      }
    }
    if (caindo) fechar(iMx, iMn, !fechada);
    return out;
  }
  function taparBuracos(arr, ate, arred) {
    let ult = -1;
    for (let k = 0; k <= ate && k < arr.length; k++) {
      if (arr[k] == null) continue;
      const vao = k - ult - 1;
      if (ult >= 0 && vao > 0 && vao <= FAIXA_FINA_BURACO) {
        for (let j = ult + 1; j < k; j++) arr[j] = arred(arr[ult] + (arr[k] - arr[ult]) * (j - ult) / (k - ult));
      }
      ult = k;
    }
    return arr;
  }
  function linhaFina(perfil, fechada) {
    const N = FAIXA_FINA, sk = new Array(N).fill(0), nk = new Array(N).fill(0), sg = new Array(N).fill(0), ng = new Array(N).fill(0), st = new Array(N).fill(0), nt = new Array(N).fill(0);
    if (!perfil || !perfil.length) return { kmh: new Array(N).fill(null), g: new Array(N).fill(null), ate: -1, gFonte: null, fase: ".".repeat(N) };
    const vale = naVolta(perfil, fechada);
    const temZero = perfil.some((q) => q.z === true && typeof q.gl === "number");
    const gv = temZero ? null : gPelaVelocidade(perfil);
    let ate = -1;
    for (let i = 0; i < perfil.length; i++) {
      const q = perfil[i];
      if (!vale(q)) continue;
      const k = Math.min(N - 1, Math.floor(q.p * N));
      if (q.kmh != null) {
        sk[k] += q.kmh;
        nk[k]++;
      }
      if (typeof q.t === "number") {
        st[k] += q.t;
        nt[k]++;
      }
      const g2 = temZero ? q.z === true && typeof q.gl === "number" ? q.gl : null : gv[i];
      if (g2 != null && Number.isFinite(g2)) {
        sg[k] += g2;
        ng[k]++;
      }
      if (k > ate) ate = k;
    }
    const kmh = taparBuracos(sk.map((x, k) => nk[k] ? r17(x / nk[k]) : null), ate, r17);
    const g = taparBuracos(sg.map((x, k) => ng[k] ? r22(x / ng[k]) : null), ate, r22);
    return { kmh, g, ate, gFonte: temZero ? "acelerometro" : "velocidade", fase: fasesDaLinha(g, ate, kmh, st.map((x, k) => nt[k] ? x / nt[k] : null)) };
  }
  function casasDaVolta(perfil, fechada) {
    const soma = new Array(FAIXA_BINS).fill(0), n = new Array(FAIXA_BINS).fill(0), tChegou = new Array(FAIXA_BINS).fill(null);
    const vale = naVolta(perfil, fechada);
    let ate = -1;
    for (const q of perfil) {
      if (!vale(q)) continue;
      const k = Math.min(FAIXA_BINS - 1, Math.floor(q.p * FAIXA_BINS));
      if (tChegou[k] == null) tChegou[k] = q.t;
      if (q.kmh != null) {
        soma[k] += q.kmh;
        n[k]++;
      }
      if (k > ate) ate = k;
    }
    return {
      kmh: soma.map((x, k) => n[k] ? r17(x / n[k]) : null),
      t: tChegou,
      ate,
      freadas: zonasDeFreada(perfil, fechada),
      fina: linhaFina(perfil, fechada)
    };
  }
  function faseG(q) {
    if (!q || typeof q.gl !== "number" || q.z !== true) return null;
    return q.gl <= G_FREIO ? "freio" : q.gl >= TEMPO_ACEL_G ? "acel" : "alivio";
  }
  function somarTempoG(perfil, acc) {
    const a = acc || { acelS: 0, forteS: 0, freioS: 0, alivioS: 0, semGS: 0, i: 1 };
    for (let i = Math.max(1, a.i); i < perfil.length; i++) {
      const dt = perfil[i].t - perfil[i - 1].t;
      if (!(dt > 0)) continue;
      const d = Math.min(dt, TEMPO_G_TETO_S), f = faseG(perfil[i]);
      if (f === "freio") a.freioS += d;
      else if (f === "alivio") a.alivioS += d;
      else if (f === "acel") {
        a.acelS += d;
        if (perfil[i].gl >= G_ACEL) a.forteS += d;
      } else a.semGS += d;
    }
    a.i = Math.max(1, perfil.length);
    return a;
  }
  function tempoGDe(n, a) {
    const medido = a.acelS + a.freioS + a.alivioS;
    if (!(medido > 0)) return { n, ok: false, motivo: a.semGS > 0 ? "sem o zero do box (G não vale)" : "sem pontos" };
    const pct = (x) => Math.round(x / medido * 100);
    return {
      n,
      ok: true,
      acelS: r17(a.acelS),
      forteS: r17(a.forteS),
      freioS: r17(a.freioS),
      alivioS: r17(a.alivioS),
      semGS: r17(a.semGS),
      medidoS: r17(medido),
      acelPct: pct(a.acelS),
      fortePct: pct(a.forteS),
      freioPct: pct(a.freioS),
      alivioPct: pct(a.alivioS)
    };
  }
  var NUVEM_L = Math.round(NUVEM_G_LIMITE / NUVEM_G_PASSO);
  function somarNuvemG(perfil, acc, desdeS, ateS) {
    const a = acc || { casas: /* @__PURE__ */ new Map(), total: 0, i: 0 };
    const c = (g) => Math.max(-NUVEM_L, Math.min(NUVEM_L, Math.round(g / NUVEM_G_PASSO)));
    for (let i = a.i; i < perfil.length; i++) {
      const q = perfil[i];
      if (q.z !== true || typeof q.gl !== "number" || typeof q.ga !== "number") continue;
      if (desdeS != null && !(q.t >= desdeS) || ateS != null && !(q.t < ateS)) continue;
      if (typeof q.kmh === "number" && q.kmh < PARADO_KMH) continue;
      const k = c(q.gl) * 1e3 + c(q.ga);
      a.casas.set(k, (a.casas.get(k) || 0) + 1);
      a.total++;
    }
    a.i = perfil.length;
    return a;
  }
  function linhaDaVolta(v) {
    if (!v || !v.perfil || v.perfil.length < 10 || !(v.distM > 0)) return null;
    const vale = naVolta(v.perfil, true);
    const pts = v.perfil.filter((q) => vale(q) && q.x != null && q.y != null);
    let xy3 = 0;
    for (let i = 1; i < pts.length; i++) xy3 += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    return xy3 > 0 ? { n: v.n, pts, mPorXy: v.distM / xy3 } : null;
  }
  function ladoNaPista(x, y) {
    if (x == null || y == null) return null;
    let m = Infinity, cruz = 0;
    for (let i = 1; i < POLILINHA.length; i++) {
      const a = POLILINHA[i - 1], b = POLILINHA[i];
      const vx = b[0] - a[0], vy = b[1] - a[1], sq = vx * vx + vy * vy;
      if (!sq) continue;
      let t = ((x - a[0]) * vx + (y - a[1]) * vy) / sq;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = a[0] + t * vx, py = a[1] + t * vy, d2 = (x - px) * (x - px) + (y - py) * (y - py);
      if (d2 < m) {
        m = d2;
        cruz = vx * (y - py) - vy * (x - px);
      }
    }
    if (m === Infinity) return null;
    const d = Math.sqrt(m);
    return cruz < 0 ? -d : d;
  }
  function pontoNoCorte(linha, p) {
    if (!linha || p == null || !linha.pts.length) return null;
    const pts = linha.pts;
    let lo = 0, hi = pts.length - 1;
    if (p <= pts[lo].p || p >= pts[hi].p) {
      const k = p <= pts[lo].p ? lo : hi;
      return Math.abs(pts[k].p - p) <= FANTASMA_JANELA_FRAC ? { x: pts[k].x, y: pts[k].y } : null;
    }
    while (hi - lo > 1) {
      const mid = lo + hi >> 1;
      if (pts[mid].p <= p) lo = mid;
      else hi = mid;
    }
    const a = pts[lo], b = pts[hi], dp = b.p - a.p;
    if (dp > FANTASMA_JANELA_FRAC) return null;
    const t = dp > 0 ? (p - a.p) / dp : 0;
    return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
  }
  function linhaGDaVolta(v) {
    if (!v || !v.perfil || v.perfil.length < 10) return null;
    const vale = naVolta(v.perfil, true);
    const pts = v.perfil.filter((q) => vale(q) && q.z === true && typeof q.gl === "number" && typeof q.ga === "number");
    return pts.length ? { n: v.n, pts } : null;
  }
  function gNoCorte(linha, p) {
    if (!linha || p == null || !linha.pts.length) return null;
    const pts = linha.pts;
    let lo = 0, hi = pts.length - 1;
    if (p <= pts[lo].p || p >= pts[hi].p) {
      const k = p <= pts[lo].p ? lo : hi;
      return Math.abs(pts[k].p - p) <= FANTASMA_JANELA_FRAC ? { l: pts[k].gl, a: pts[k].ga } : null;
    }
    while (hi - lo > 1) {
      const mid = lo + hi >> 1;
      if (pts[mid].p <= p) lo = mid;
      else hi = mid;
    }
    const a = pts[lo], b = pts[hi], dp = b.p - a.p;
    if (dp > FANTASMA_JANELA_FRAC) return null;
    const t = dp > 0 ? (p - a.p) / dp : 0;
    return { l: r36(a.gl + t * (b.gl - a.gl)), a: r36(a.ga + t * (b.ga - a.ga)) };
  }
  function janelaDoTrecho(v, i) {
    const tr = v && v.trechos ? v.trechos[i] : null;
    if (!tr || tr.inicioT == null || tr.fimT == null) return null;
    const t0 = v.trechos[0].inicioT;
    const ultimo = i === v.trechos.length - 1;
    return { desdeS: (tr.inicioT - t0) / 1e3, ateS: ultimo ? Infinity : (tr.fimT - t0) / 1e3 };
  }
  function freouForaDoPonto(dM) {
    return typeof dM === "number" && Number.isFinite(dM) ? Math.abs(dM) > FREOU_NO_PONTO_M : null;
  }
  function tom(difS) {
    return difS == null ? null : difS <= 0 ? "ganhou" : difS < 0.1 ? "perto" : "perdeu";
  }
  function motivosDaPerda(u, r, fu, fr) {
    const motivos = [];
    if (!u || !r) return motivos;
    if (u.kmhMin != null && r.kmhMin != null && u.kmhMin < r.kmhMin - 1) motivos.push({ tipo: "minima", texto: `mínima ${virg(r17(r.kmhMin - u.kmhMin))} km/h abaixo da sua melhor` });
    if (u.kmhSaida != null && r.kmhSaida != null && u.kmhSaida < r.kmhSaida - 1) motivos.push({ tipo: "saida", texto: `saída ${virg(r17(r.kmhSaida - u.kmhSaida))} km/h mais lenta` });
    if (fu && fr && fu.ok && fr.ok && fu.inicioFreadaM != null && fr.inicioFreadaM != null) {
      const cedo = r17(fr.inicioFreadaM - fu.inicioFreadaM);
      if (cedo > 0 && freouForaDoPonto(cedo)) motivos.push({ tipo: "freada", texto: `freou ${virg(cedo)} m mais cedo` });
    }
    return motivos;
  }
  function planoDoStint(lido, stint) {
    if (lido === void 0) return null;
    if (!lido || !lido.plano) return { tem: false };
    const pl = lido.plano;
    const paradas = (Array.isArray(pl.paradas) ? pl.paradas : []).filter((p) => Number.isFinite(p && p.volta)).map((p) => ({ volta: p.volta, motivo: p.motivo || "box" })).sort((a, b) => a.volta - b.volta);
    const base = {
      tem: true,
      deHoje: !!lido.deHoje,
      dia: lido.dia || null,
      proposito: pl.proposito || null,
      foco: pl.foco || null,
      voltas: Number.isFinite(pl.voltas) ? pl.voltas : null,
      paradas,
      pneu: pl.tipoPneu && pl.tipoPneu !== "desconhecido" ? pl.tipoPneu : null
    };
    if (!base.deHoje) return base;
    const feitas = stint ? stint.feitas : 0;
    const prox = paradas.find((p) => p.volta > feitas) || null;
    return {
      ...base,
      feitas,
      faltam: base.voltas != null ? Math.max(0, base.voltas - feitas) : null,
      proximaParada: prox ? { ...prox, emVoltas: prox.volta - feitas } : null
    };
  }
  function planoNoDia(lido, dia) {
    if (!dia || !lido || !lido.plano) return lido;
    return { ...lido, deHoje: !!lido.dia && lido.dia === dia };
  }
  function cartaoDaVolta(s, plano) {
    const n = s && s.voltaAtual && s.voltaAtual.n != null ? s.voltaAtual.n : null;
    if (!s) return { modo: "volta", n };
    if (s.parado && s.parado.contada) return { modo: "box", n };
    if (s.saidaDoBox) return { modo: "aquecimento", n };
    if (n == null && s.fresco && s.agora && typeof s.agora.kmh === "number") {
      return { modo: s.agora.kmh >= PARADO_KMH ? "aquecimento" : "box", n };
    }
    if (n != null && plano && plano.tem && plano.deHoje) {
      const ultima = plano.proximaParada ? plano.proximaParada.volta : plano.voltas;
      if (Number.isFinite(ultima) && n === ultima) return { modo: "resfriamento", n };
    }
    return { modo: "volta", n };
  }
  var COLUNA_VOLTAS_LINHAS = 12;
  var COLUNA_VOLTAS_A_FRENTE = 3;
  function colunaDasVoltas(stint, plano) {
    const feitas = stint && Array.isArray(stint.voltas) ? stint.voltas : [];
    const prog = plano && plano.tem && plano.deHoje && Number.isFinite(plano.voltas) && plano.voltas > 0 ? plano.voltas : 0;
    if (!prog) return { programado: false, total: null, linhas: feitas.slice(-COLUNA_VOLTAS_LINHAS).map((v) => ({ ...v, feita: true })) };
    const porN = new Map(feitas.map((v) => [v.n, v]));
    const ultimaN = feitas.length ? feitas[feitas.length - 1].n : 0;
    const total = Math.max(prog, ultimaN);
    const fim = Math.min(total, Math.max(COLUNA_VOLTAS_LINHAS, ultimaN + 1 + COLUNA_VOLTAS_A_FRENTE));
    const linhas = [];
    for (let n = Math.max(1, fim - COLUNA_VOLTAS_LINHAS + 1); n <= fim; n++) {
      const v = porN.get(n);
      linhas.push(v ? { ...v, feita: true } : { n, feita: false });
    }
    return { programado: true, total, linhas };
  }
  function criarCerebroTvBlocosGps() {
    const kv = (v) => v && v.chaveCache != null ? v.chaveCache : v.n;
    const cache = /* @__PURE__ */ new Map();
    const casasMelhor = /* @__PURE__ */ new Map();
    const tempoFechada = /* @__PURE__ */ new Map();
    const nuvemFechada = /* @__PURE__ */ new Map();
    const linhas = /* @__PURE__ */ new Map();
    const linhasG = /* @__PURE__ */ new Map();
    let nuvemTrecho = null;
    let emCurso = null;
    let nuvemEmCurso = null;
    function medidas(v, lista) {
      if (!cache.has(kv(v))) cache.set(kv(v), medirVolta(v, lista));
      return cache.get(kv(v));
    }
    function casasDe(v) {
      if (!casasMelhor.has(kv(v))) casasMelhor.set(kv(v), casasDaVolta(v.perfil, true));
      return casasMelhor.get(kv(v));
    }
    function linhaDe(v) {
      if (!linhas.has(kv(v))) linhas.set(kv(v), linhaDaVolta(v));
      return linhas.get(kv(v));
    }
    function somasEmCurso(s) {
      const pa = s.perfilAtual, n = s.voltaAtual ? s.voltaAtual.n : null;
      if (!pa || n == null) return null;
      if (!emCurso || emCurso.n !== n || emCurso.perfil !== pa || emCurso.tempo && pa.length < emCurso.tempo.i) {
        emCurso = { n, perfil: pa, tempo: null };
      }
      emCurso.tempo = somarTempoG(pa, emCurso.tempo);
      return emCurso;
    }
    function blocoTempoG(s, ultima, melhorV) {
      const ec = somasEmCurso(s);
      const daFechada = (v) => {
        if (!v || !v.perfil) return null;
        if (!tempoFechada.has(kv(v))) tempoFechada.set(kv(v), tempoGDe(v.n, somarTempoG(v.perfil)));
        return tempoFechada.get(kv(v));
      };
      const atual = ec ? tempoGDe(ec.n, ec.tempo) : null;
      if (!atual && !ultima && !melhorV) return null;
      return {
        regua: { freioG: G_FREIO, acelG: TEMPO_ACEL_G, forteG: G_ACEL },
        fonte: "G do RaceBox (sem sensor de pedal)",
        atual,
        ultima: daFechada(ultima),
        melhor: daFechada(melhorV)
      };
    }
    function blocoNuvemG(s, voltas, refDoTrecho) {
      const cg = s.circuloG || {};
      const vivo = cg.vivo || null;
      const lista = s.trechos && s.trechos.lista || [];
      const va = s.voltaAtual || null, pa = s.perfilAtual;
      const i = va && va.trechoAtual != null && lista[va.trechoAtual - 1] ? va.trechoAtual - 1 : null;
      const base = { passo: NUVEM_G_PASSO, limiteG: NUVEM_G_LIMITE, vivo };
      if (i == null) {
        if (!vivo) return null;
        const motivo = !lista.length ? "sem trechos cadastrados nesta pista" : "aguardando o carro cruzar a chegada";
        return { ...base, trecho: null, rotulo: motivo, passagens: 0, total: 0, maxN: 0, celulas: [], ghost: null, semFantasma: null };
      }
      const tr = lista[i];
      const fechadas = voltas.filter((v) => v.perfil && v.trechos && trechoVale(v, i));
      const chave = i + "|" + fechadas.map((v) => v.n).join(",");
      if (!nuvemTrecho || nuvemTrecho.chave !== chave) {
        const casas2 = /* @__PURE__ */ new Map();
        let total2 = 0;
        for (const v of fechadas) {
          const k = v.n + ":" + i;
          if (!nuvemFechada.has(k)) {
            const j = janelaDoTrecho(v, i);
            nuvemFechada.set(k, j ? somarNuvemG(v.perfil, null, j.desdeS, j.ateS) : null);
          }
          const nv = nuvemFechada.get(k);
          if (!nv) continue;
          nv.casas.forEach((c, kk) => casas2.set(kk, (casas2.get(kk) || 0) + c));
          total2 += nv.total;
        }
        nuvemTrecho = { chave, casas: casas2, total: total2 };
      }
      let ec = null;
      if (pa && va) {
        const desdeS = (va.trechos || []).reduce((a, x) => a + x.tempoS, 0);
        if (!nuvemEmCurso || nuvemEmCurso.n !== va.n || nuvemEmCurso.perfil !== pa || nuvemEmCurso.i !== i || pa.length < nuvemEmCurso.acc.i) {
          nuvemEmCurso = { n: va.n, perfil: pa, i, desdeS, acc: null };
        }
        nuvemEmCurso.acc = somarNuvemG(pa, nuvemEmCurso.acc, nuvemEmCurso.desdeS);
        ec = nuvemEmCurso.acc;
      }
      const casas = new Map(nuvemTrecho.casas);
      if (ec) ec.casas.forEach((c, k) => casas.set(k, (casas.get(k) || 0) + c));
      const total = nuvemTrecho.total + (ec ? ec.total : 0);
      const celulas = [];
      let maxN = 0;
      casas.forEach((c, k) => {
        const il = Math.round(k / 1e3), ia = k - il * 1e3;
        celulas.push([r22(il * NUVEM_G_PASSO), r22(ia * NUVEM_G_PASSO), c]);
        if (c > maxN) maxN = c;
      });
      for (const cl of celulas) cl.push(maxN ? r22(Math.sqrt(cl[2] / maxN)) : 0);
      const passagens = fechadas.filter((v) => {
        const nv = nuvemFechada.get(v.n + ":" + i);
        return nv && nv.total > 0;
      }).length + (ec && ec.total > 0 ? 1 : 0);
      let ghost = null, semFantasma = null;
      const ref = refDoTrecho(i);
      const q = pa && pa.length ? pa[pa.length - 1] : null;
      if (!ref) semFantasma = "falta uma passagem válida fechada";
      else if (!q || q.p == null) semFantasma = "sem ponto do carro na volta em curso";
      else {
        if (!linhasG.has(kv(ref))) linhasG.set(kv(ref), linhaGDaVolta(ref));
        const g = gNoCorte(linhasG.get(kv(ref)), q.p);
        if (g) ghost = { volta: ref.n, l: g.l, a: g.a };
        else semFantasma = "a v" + ref.n + " não registrou G neste ponto";
      }
      const nome = tr.nome || "Trecho " + (i + 1);
      return {
        ...base,
        trecho: { i: i + 1, nome },
        rotulo: nome + " · " + passagens + (passagens === 1 ? " passagem" : " passagens"),
        passagens,
        total,
        maxN,
        voltas: passagens,
        celulas,
        // [G longitudinal, G lateral, pontos, intensidade 0–1] — só com o zero do box, só deste trecho
        ghost,
        semFantasma
      };
    }
    function blocoPosicao(s, melhorV, refDoTrecho) {
      const pa = s.perfilAtual, va = s.voltaAtual || null;
      const q = va && pa && pa.length ? pa[pa.length - 1] : s.pontoAgora;
      if (!q) return null;
      const mPorU = melhorV && melhorV.distM > 0 ? melhorV.distM / COMPRIMENTO : null;
      const base = {
        base: "pista do mapa",
        meiaU: ASFALTO_MEIA_U,
        meiaM: mPorU ? r17(ASFALTO_MEIA_U * mPorU) : null,
        limiteU: r22(POSICAO_LIMITE_U),
        limiteM: POSICAO_LIMITE_M,
        fresco: !!s.fresco,
        fase: faseG(q),
        p: q.p,
        gl: q.z === true && typeof q.gl === "number" ? r22(q.gl) : null
      };
      const u = ladoNaPista(q.x, q.y);
      if (u == null || Math.abs(u) > ESCAPE_MEIA_U) return { ...base, carro: null, ghost: null, verde: null, motivo: "fora da pista do mapa (box ou saída)" };
      const ponto2 = (w) => ({
        u: r17(w),
        frac: r36(Math.max(-1, Math.min(1, w / POSICAO_LIMITE_U))),
        m: mPorU ? r17(w * mPorU) : null,
        alem: Math.abs(w) > POSICAO_LIMITE_U
      });
      const carro = { ...ponto2(u), lado: Math.abs(u) <= POSICAO_CENTRO_FRAC * POSICAO_LIMITE_U ? "centro" : u < 0 ? "esquerda" : "direita" };
      const lista = s.trechos && s.trechos.lista || [];
      let ghost = null, semFantasma = !melhorV ? "falta uma volta válida fechada" : !va ? "o carro ainda não cruzou a chegada nesta tela" : null;
      if (melhorV && va) {
        const i = va.trechoAtual != null ? va.trechoAtual - 1 : null;
        const ref = i != null && lista[i] ? refDoTrecho(i) : null;
        const como = ref ? "melhor passagem do trecho" : "melhor volta";
        const vg = ref || melhorV;
        const xy3 = pontoNoCorte(linhaDe(vg), q.p);
        const ug = xy3 ? ladoNaPista(xy3.x, xy3.y) : null;
        if (ug != null && Math.abs(ug) <= ESCAPE_MEIA_U) {
          ghost = { volta: vg.n, como, trecho: ref ? { i: i + 1, nome: lista[i].nome, tempoS: ref.trechos[i].tempoS } : null, ...ponto2(ug) };
        } else {
          semFantasma = xy3 ? "a v" + vg.n + " passou fora da pista do mapa neste ponto" : "a v" + vg.n + " não registrou passagem neste ponto";
        }
      }
      const verde = recordeDoTrecho(s, VERDE_S);
      const r = recordeDoTrecho(s, OURO_S);
      const ouro = r ? { ...r, durS: OURO_S } : null;
      return { ...base, carro, ghost, semFantasma: ghost ? null : semFantasma, verde, ouro };
    }
    function referenciaDe(s) {
      const voltas = s.voltas || [], ref = s.referencia || null;
      const daVolta = (n) => n == null ? null : voltas.find((v) => v.n === n) || null;
      return {
        melhorV: ref ? ref.volta || daVolta(ref.n) : null,
        refDoTrecho: (i) => {
          const r = ref && ref.trechos ? ref.trechos[i] : null;
          return r ? r.volta || daVolta(r.n) : null;
        }
      };
    }
    function posicao(s) {
      if (!s) return null;
      const { melhorV, refDoTrecho } = referenciaDe(s);
      return blocoPosicao(s, melhorV, refDoTrecho);
    }
    const memoFaixa = /* @__PURE__ */ new WeakMap();
    function pacote(s, opts = {}) {
      if (!s) return null;
      const voltas = s.voltas || [];
      const lista = s.trechos && s.trechos.lista || [];
      const melhor = s.melhorVolta;
      const tempos = voltas.filter((v) => !v.descarte).map((v) => v.tempoS);
      const refS = s.referencia || null;
      const stint = {
        voltaAtual: s.voltaAtual ? s.voltaAtual.n : null,
        decorridoVoltaS: s.voltaAtual ? s.voltaAtual.decorridoS : null,
        feitas: voltas.length,
        nValidas: tempos.length,
        voltas: voltas.map((v, i) => ({
          n: v.n,
          tempoS: v.tempoS,
          deltaS: melhor ? r36(v.tempoS - melhor.tempoS) : null,
          melhor: !!melhor && v.n === melhor.n,
          ultima: i === voltas.length - 1,
          descarte: v.descarte || null
        })),
        melhor: melhor ? { n: melhor.n, tempoS: melhor.tempoS } : null,
        ultimaS: voltas.length ? voltas[voltas.length - 1].tempoS : null,
        mediaS: tempos.length ? r36(tempos.reduce((a, b) => a + b, 0) / tempos.length) : null,
        totalS: tempos.length ? r36(tempos.reduce((a, b) => a + b, 0)) : null,
        consistencia: s.consistencia || null,
        // repassa a conta do cérebro do GPS (a tela do stint só exibe)
        // a ideal ÚNICA do cérebro do GPS: pelos trechos (melhor passagem válida de cada um); sem trechos, pelos setores
        idealS: refS && refS.idealS != null ? refS.idealS : s.voltaIdealS != null ? s.voltaIdealS : null,
        idealComo: refS ? refS.idealComo || null : null
      };
      let acum = 0;
      const deltaAcum = {
        contra: "melhor volta válida",
        // a volta que não vale fica na lista com o Δ dela, mas não soma no acumulado
        voltas: stint.voltas.map((v) => {
          if (!v.descarte) acum += v.deltaS || 0;
          return { n: v.n, deltaS: v.deltaS, acumS: r36(acum), valida: !v.descarte };
        }),
        ultimaDeltaS: s.deltaUltimaS != null ? s.deltaUltimaS : null,
        ultimaN: s.ultimaValidaN != null ? s.ultimaValidaN : null
      };
      let iCurva = -1;
      if (lista.length) {
        const atual = s.voltaAtual && s.voltaAtual.trechoAtual ? s.voltaAtual.trechoAtual - 1 : 0;
        for (let k = 0; k < lista.length; k++) {
          const i = (atual + k) % lista.length;
          if (lista[i].tipo === "curva") {
            iCurva = i;
            break;
          }
        }
      }
      let curva = null;
      const validas = voltas.filter((v) => !v.descarte);
      const ultima = validas.length ? validas[validas.length - 1] : null;
      const { melhorV, refDoTrecho } = referenciaDe(s);
      if (iCurva >= 0) {
        const tr = lista[iCurva];
        curva = { i: iCurva + 1, nome: tr.nome, tipoCurva: tr.tipoCurva || null, passagem: null, frenagem: null, vmin: null };
        const ref = refDoTrecho(iCurva);
        if (ultima && ultima.trechos && ref) {
          const u = ultima.trechos[iCurva], r = ref.trechos[iCurva];
          const dif = (a, b) => a != null && b != null ? r17(a - b) : null;
          const difS = r36(u.tempoS - r.tempoS);
          curva.passagem = {
            volta: ultima.n,
            refVolta: ref.n,
            ehRef: ref === ultima,
            // o MESMO objeto (comparação de outra sessão pode ter o mesmo número)
            entrada: { kmh: u.kmhEntrada, ref: r.kmhEntrada, delta: dif(u.kmhEntrada, r.kmhEntrada) },
            minima: { kmh: u.kmhMin, ref: r.kmhMin, delta: dif(u.kmhMin, r.kmhMin) },
            saida: { kmh: u.kmhSaida, ref: r.kmhSaida, delta: dif(u.kmhSaida, r.kmhSaida) },
            tempoS: u.tempoS,
            refTempoS: r.tempoS,
            difS,
            tom: tom(difS)
          };
          const mu = medidas(ultima, lista)[iCurva], mr = medidas(ref, lista)[iCurva];
          if (mu) {
            const fu = mu.frenagem, fr = mr ? mr.frenagem : null;
            curva.frenagem = fu.ok ? {
              ...fu,
              ref: fr && fr.ok ? fr : null,
              freouAntesM: fr && fr.ok && fu.inicioFreadaM != null && fr.inicioFreadaM != null ? r17(fr.inicioFreadaM - fu.inicioFreadaM) : null,
              serie: mu.serieG,
              serieRef: mr ? mr.serieG : null
            } : { ok: false, motivo: fu.motivo };
            curva.vmin = {
              kmh: u.kmhMin,
              ref: r.kmhMin,
              delta: dif(u.kmhMin, r.kmhMin),
              serie: mu.serieKmh,
              serieRef: mr ? mr.serieKmh : null
            };
          }
        }
      }
      let coach = null;
      const perdas = s.trechos && s.trechos.validas && s.trechos.validas.perdasUltima || [];
      const maior = perdas.find((p) => lista[p.i - 1] && lista[p.i - 1].tipo === "curva") || perdas[0] || null;
      if (maior && ultima && ultima.trechos) {
        const i = maior.i - 1;
        const ref = refDoTrecho(i);
        const u = ultima.trechos[i], r = ref ? ref.trechos[i] : null;
        const mu = r && lista[i].tipo === "curva" ? medidas(ultima, lista)[i] : null;
        const mr = mu && ref ? medidas(ref, lista)[i] : null;
        const motivos = motivosDaPerda(u, r, mu && mu.frenagem, mr && mr.frenagem);
        coach = {
          trecho: maior.i,
          nome: maior.nome,
          perdeuS: maior.difS,
          volta: ultima.n,
          refVolta: ref ? ref.n : null,
          frase: `${maior.nome}: perdeu ${String(maior.difS.toFixed(2)).replace(".", ",")} s`,
          motivos
        };
      }
      const vMelhor = melhorV;
      const perfilAtual = s.perfilAtual && s.perfilAtual.length ? s.perfilAtual : null;
      let faixa = null;
      const anteriores = voltas.filter((v) => v.perfil).slice(-ANTERIORES_N).reverse().map((v) => ({ n: v.n, tempoS: v.tempoS, valida: !v.descarte, descarte: v.descarte || null, kmh: casasDe(v).kmh }));
      if (perfilAtual || vMelhor && vMelhor.perfil || anteriores.length) {
        const cm = vMelhor && vMelhor.perfil ? casasDe(vMelhor) : null;
        const ca = perfilAtual && s.voltaAtual ? casasDaVolta(perfilAtual, false) : null;
        let delta = null, deltaAgoraS = null;
        if (ca && cm && ca.ate >= 0) {
          delta = new Array(FAIXA_BINS).fill(null);
          for (let k = 0; k <= ca.ate; k++) if (ca.t[k] != null && cm.t[k] != null) {
            delta[k] = r36(ca.t[k] - cm.t[k]);
            deltaAgoraS = delta[k];
          }
        }
        const ultP = perfilAtual ? perfilAtual[perfilAtual.length - 1].p : null;
        faixa = {
          casas: FAIXA_BINS,
          // erro 7 (07/11): tamanho de cada casa em metros, pela distância MEDIDA da melhor volta (a mesma de blocoPosicao).
          // Em Brasília ~27 m: a marca de freada da faixa é aproximada a esse tanto; o ponto de freada medido é a Frenagem.
          casaM: vMelhor && vMelhor.distM > 0 ? Math.round(vMelhor.distM / FAIXA_BINS) : null,
          fonte: "gps",
          // velocidade do GPS do RaceBox (Flávio 28/10: "só vamos usar o GPS do RaceBox")
          melhor: cm ? { n: vMelhor.n, tempoS: vMelhor.tempoS, kmh: cm.kmh, freadas: cm.freadas } : null,
          atual: ca ? { n: s.voltaAtual.n, kmh: ca.kmh, ate: ca.ate, freadas: ca.freadas } : null,
          anteriores,
          cursor: ca && ca.ate >= 0 && ultP != null ? ultP : null,
          delta,
          deltaAgoraS,
          curvas: lista.filter((tr) => tr.tipo === "curva").map((tr) => ({ nome: tr.nome, de: tr.de, ate: tr.ate })),
          // linha fina (09/11): o desenho usa esta para a melhor e a atual; sem ela, as casas de cima
          // Traço da atual: vermelho quando o G está abaixo de freioG (SOLTOU_G, a régua do mapa da freada), azul fora;
          // largura = base + extra × min(1, |G| / gCheio) — engrossa no freio forte e afina ao soltar (trail braking).
          fina: cm || ca ? {
            casas: FAIXA_FINA,
            gCheio: FAIXA_G_CHEIO,
            freioG: SOLTOU_G,
            melhor: cm ? { kmh: cm.fina.kmh, g: cm.fina.g, gFonte: cm.fina.gFonte, fase: cm.fina.fase } : null,
            atual: ca ? { kmh: ca.fina.kmh, g: ca.fina.g, ate: ca.fina.ate, gFonte: ca.fina.gFonte, fase: ca.fina.fase } : null
          } : null
        };
      }
      const quadro2 = montarQuadro(s, lista, ultima, vMelhor, refDoTrecho, faixa, stint);
      if (quadro2) quadro2.velocidades = velocidadesExtremas({
        voltas,
        melhor: vMelhor,
        historico: opts.historicoVel,
        memo: memoFaixa,
        emCurso: s.perfilAtual,
        antesDaLinha: s.perfilAntesDaLinha,
        curvas: lista.filter((tr) => tr.tipo === "curva")
      });
      if (quadro2) quadro2.deltaTrecho = deltaDoTrecho(s, opts.historicoVel);
      const plano = planoDoStint(opts.plano, stint);
      return {
        stint,
        deltaAcum,
        curva,
        coach,
        faixa,
        quadro: quadro2,
        plano,
        colunaVoltas: colunaDasVoltas(stint, plano),
        cartaoVolta: cartaoDaVolta(s, plano),
        tempoG: blocoTempoG(s, ultima, vMelhor),
        nuvemG: blocoNuvemG(s, voltas, refDoTrecho),
        posicao: blocoPosicao(s, vMelhor, refDoTrecho)
      };
    }
    function montarQuadro(s, lista, ultimaV, vMelhor, refDoTrecho, faixa, stint) {
      if (!lista.length) return null;
      const at = s.voltaAtual, feitos = at && at.trechos || [];
      const iAgora = at && at.trechoAtual ? at.trechoAtual - 1 : null;
      const passagem = (m, fr) => m ? {
        entrada: m.kmhEntrada,
        freadaM: fr && fr.ok && fr.inicioFreadaM != null ? fr.inicioFreadaM : null,
        vmin: m.kmhMin,
        saida: m.kmhSaida,
        tempoS: m.tempoS
      } : null;
      let somaDeltaS = null;
      const curvas = [];
      lista.forEach((tr, i) => {
        if (tr.tipo !== "curva") return;
        const agora = !!at && iAgora === i;
        let u = null, uN = null, uFr = null, aoVivo = false;
        if (feitos[i] || agora && at.trechoAgora) {
          aoVivo = !feitos[i];
          u = aoVivo ? { kmhEntrada: at.trechoAgora.kmhEntrada, kmhMin: at.trechoAgora.kmhMin, kmhSaida: null, tempoS: null } : feitos[i];
          uN = at.n;
          const rc = s.perfilAtual ? recorte(s.perfilAtual, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
          uFr = rc ? medirFrenagem(rc.pts, rc.dEnt) : null;
        } else if (ultimaV && ultimaV.trechos) {
          u = ultimaV.trechos[i];
          uN = ultimaV.n;
          const mu = medidas(ultimaV, lista)[i];
          uFr = mu ? mu.frenagem : null;
        }
        const ref = refDoTrecho(i);
        const mr = ref ? medidas(ref, lista)[i] : null;
        const pu = passagem(u, uFr), pm = passagem(ref ? ref.trechos[i] : null, mr ? mr.frenagem : null);
        const ehRef = !!(pu && ref && uN === ref.n && (s.voltas || []).indexOf(ref) >= 0);
        let delta = null;
        if (pu && pm && !ehRef) {
          delta = {};
          for (const k of Object.keys(pu)) delta[k] = pu[k] != null && pm[k] != null && (!aoVivo || k === "entrada" || k === "freadaM") ? (k === "tempoS" ? r36 : r17)(pu[k] - pm[k]) : null;
          if (delta.tempoS != null) somaDeltaS = r36((somaDeltaS || 0) + delta.tempoS);
        }
        let progresso = null, trilha = null;
        if (agora && faixa && faixa.cursor != null) {
          const vol = (a, b) => b >= a ? b - a : b + 1 - a;
          const vao = vol(tr.de, tr.ate) || 1;
          progresso = Math.max(0, Math.min(1, vol(tr.de, faixa.cursor) / vao));
          if (faixa.atual) {
            const n = faixa.casas, kmh = faixa.atual.kmh, fr = faixa.atual.freadas;
            trilha = [];
            const k0 = Math.floor(tr.de * n), nk = Math.max(1, Math.round(progresso * vao * n));
            for (let j = 0; j < nk; j++) {
              const k = (k0 + j) % n;
              if (k > faixa.atual.ate || kmh[k] == null) continue;
              const freia = fr.some((z) => k >= Math.floor(z.de * n) && k <= Math.floor(z.ate * n));
              const t = freia ? "freia" : "acelera", de = r36(Math.min(1, j / (vao * n)));
              if (!trilha.length || trilha[trilha.length - 1].tom !== t) trilha.push({ de, tom: t });
            }
          }
        }
        curvas.push({
          i: i + 1,
          nome: tr.nome,
          estado: agora ? "agora" : u ? "feita" : "aguardando",
          ultimaVolta: uN,
          refVolta: ref ? ref.n : null,
          ehRef,
          aoVivo,
          maisPerdeu: false,
          melhor: pm,
          ultima: pu,
          delta,
          progresso,
          trilha
        });
      });
      let perda = null;
      if (ultimaV && ultimaV.trechos) {
        lista.forEach((tr, i) => {
          const ref = refDoTrecho(i);
          if (tr.tipo !== "curva" || !ref || ref === ultimaV || !ultimaV.trechos[i] || !ref.trechos[i]) return;
          const difS = r36(ultimaV.trechos[i].tempoS - ref.trechos[i].tempoS);
          if (difS > 0 && (perda == null || difS > perda.perdeuS)) perda = { i: i + 1, nome: tr.nome, perdeuS: difS, ref };
        });
        if (perda) {
          const ref = perda.ref, k = perda.i - 1, mu = medidas(ultimaV, lista)[k], mr = medidas(ref, lista)[k];
          const motivos = motivosDaPerda(ultimaV.trechos[k], ref.trechos[k], mu && mu.frenagem, mr && mr.frenagem);
          delete perda.ref;
          perda = {
            ...perda,
            volta: ultimaV.n,
            refVolta: ref.n,
            motivos,
            frase: `${perda.nome}: perdeu ${virg(perda.perdeuS.toFixed(2))} s` + (motivos.length ? " — " + motivos.map((m) => m.texto).join(" · ") : "")
          };
          curvas.find((c) => c.i === perda.i).maisPerdeu = true;
        }
      }
      return {
        perda,
        volta: at ? { n: at.n, decorridoS: at.decorridoS, deltaAgoraS: faixa ? faixa.deltaAgoraS : null } : null,
        kmh: s.fresco && s.agora && typeof s.agora.kmh === "number" ? r17(s.agora.kmh) : null,
        ultimaS: stint.ultimaS,
        melhor: vMelhor ? { n: vMelhor.n, tempoS: vMelhor.tempoS } : null,
        refVolta: vMelhor ? vMelhor.n : null,
        voltasFechadas: stint.feitas,
        // > 0 sem referência = só voltas descartadas até agora (a tela diz "sem volta válida")
        idealTrechosS: s.trechos && s.trechos.validas ? s.trechos.validas.voltaIdealS : null,
        somaDeltaS,
        curvas
      };
    }
    return { pacote, posicao };
  }

  // web/command-box/cerebro/cerebro-freadas.js
  var PONTOS_SERIE_FREADAS = 80;
  var PONTOS_MAPA = 600;
  var PONTOS_TRILHA = 40;
  var r18 = (x) => Math.round(x * 10) / 10;
  var r23 = (x) => Math.round(x * 100) / 100;
  var r37 = (x) => Math.round(x * 1e3) / 1e3;
  function pontoEm2(pts, dEnt, m) {
    if (m == null) return null;
    let best = null;
    for (const q of pts) if (best == null || Math.abs(q.d - dEnt - m) < Math.abs(best.d - dEnt - m)) best = q;
    return best;
  }
  function medirPassagem(v, tr, i) {
    const tv = Array.isArray(v.trechos) ? v.trechos[i] : null;
    const base = {
      volta: v.n,
      tempoS: tv ? tv.tempoS : null,
      kmhEntrada: tv ? tv.kmhEntrada : null,
      kmhMin: tv ? tv.kmhMin : null,
      kmhSaida: tv ? tv.kmhSaida : null
    };
    const rc = v.perfil ? recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
    if (!rc) return { passagem: { ...base, ok: false, motivo: "volta sem pontos nesta curva" }, serie: null };
    const f = medirFrenagem(rc.pts, rc.dEnt);
    const serie = {
      volta: v.n,
      g: serieDistancia(rc.pts, rc.dEnt, "gl", PONTOS_SERIE_FREADAS),
      kmh: serieDistancia(rc.pts, rc.dEnt, "kmh", PONTOS_SERIE_FREADAS)
    };
    if (!f.ok) return { passagem: { ...base, ok: false, motivo: f.motivo }, serie };
    const qMin = pontoEm2(rc.pts, rc.dEnt, f.minimaM);
    const minima = qMin ? { m: f.minimaM, x: qMin.x, y: qMin.y, kmh: f.kmhMin } : null;
    if (!f.freou) {
      return { passagem: {
        ...base,
        ok: true,
        freou: false,
        inicio: null,
        fim: null,
        minima,
        distanciaFrenagemM: null,
        ateMinimaM: null,
        perdeuKmh: null,
        trilha: null,
        picoG: null,
        gMedio: null,
        trail: false,
        soltou: null,
        retomadaM: f.retomadaM
      }, serie };
    }
    const qIni = pontoEm2(rc.pts, rc.dEnt, f.inicioFreadaM);
    const fimM = f.soltouM != null ? f.soltouM : f.minimaM;
    const qFim = pontoEm2(rc.pts, rc.dEnt, fimM);
    const naFreada = rc.pts.filter((q) => q.gl != null && q.d - rc.dEnt >= f.inicioFreadaM - 0.05 && q.d - rc.dEnt <= fimM + 0.05);
    const gMedio = naFreada.length ? r23(naFreada.reduce((s, q) => s + q.gl, 0) / naFreada.length) : null;
    const comXY = naFreada.filter((q) => q.x != null && q.y != null);
    const passo = Math.max(1, Math.ceil(comXY.length / PONTOS_TRILHA));
    const trilha = comXY.filter((q, k) => k % passo === 0 || k === comXY.length - 1).map((q) => ({ x: q.x, y: q.y, g: r23(q.gl) }));
    return {
      passagem: {
        ...base,
        ok: true,
        freou: true,
        inicio: { m: f.inicioFreadaM, x: qIni ? qIni.x : null, y: qIni ? qIni.y : null, kmh: qIni ? qIni.kmh : null },
        fim: { m: fimM, x: qFim ? qFim.x : null, y: qFim ? qFim.y : null, kmh: qFim ? qFim.kmh : null },
        minima,
        distanciaFrenagemM: r18(fimM - f.inicioFreadaM),
        ateMinimaM: r18(f.minimaM - f.inicioFreadaM),
        perdeuKmh: qIni && qFim && qIni.kmh != null && qFim.kmh != null ? r18(qIni.kmh - qFim.kmh) : null,
        trilha,
        picoG: f.picoFreioG,
        gMedio,
        trail: f.trail,
        soltou: f.soltou,
        retomadaM: f.retomadaM
      },
      serie
    };
  }
  function tracado(v) {
    const pts = (v && v.perfil ? v.perfil : []).filter((q) => q.x != null && q.y != null);
    if (!pts.length) return [];
    const passo = Math.max(1, Math.floor(pts.length / PONTOS_MAPA));
    const out = [];
    for (let i = 0; i < pts.length; i += passo) out.push({ x: pts[i].x, y: pts[i].y });
    return out;
  }
  function medirPassagemGuardada(v, tr, i, memo3) {
    if (!memo3 || !Array.isArray(v.perfil)) return medirPassagem(v, tr, i);
    let porTrecho = memo3.get(v.perfil);
    if (!porTrecho) {
      porTrecho = /* @__PURE__ */ new Map();
      memo3.set(v.perfil, porTrecho);
    }
    let g = porTrecho.get(i);
    if (!g || g.tr !== tr || g.trechos !== v.trechos || g.n !== v.n) {
      const r = medirPassagem(v, tr, i);
      g = { tr, trechos: v.trechos, n: v.n, passagem: r.passagem, serie: r.serie };
      porTrecho.set(i, g);
    }
    return { passagem: { ...g.passagem }, serie: g.serie };
  }
  function analisarFreadas(pacote, o = {}) {
    const memo3 = o && o.memo instanceof WeakMap ? o.memo : null;
    const voltasIn = pacote && Array.isArray(pacote.voltas) ? pacote.voltas : [];
    const lista = pacote && pacote.trechos && Array.isArray(pacote.trechos.lista) ? pacote.trechos.lista : [];
    const validas = voltasIn.filter((v) => !v.descarte && Number.isFinite(v.tempoS));
    const ref = validas.reduce((a, v) => a == null || v.tempoS < a.tempoS ? v : a, null);
    if (!lista.some((t) => t.tipo === "curva")) {
      return {
        ok: false,
        motivo: "pista sem curvas cadastradas (trechos da metodologia)",
        voltas: [],
        ref: null,
        curvas: [],
        mapa: tracado(ref || voltasIn[0])
      };
    }
    if (!voltasIn.length) return { ok: false, motivo: "nenhuma volta fechada", voltas: [], ref: null, curvas: [], mapa: [] };
    const curvas = [];
    lista.forEach((tr, i) => {
      if (tr.tipo !== "curva") return;
      const passagens = [], series = [];
      for (const v of voltasIn) {
        const { passagem, serie } = medirPassagemGuardada(v, tr, i, memo3);
        passagens.push(passagem);
        if (serie) series.push(serie);
      }
      const pRef = ref ? passagens.find((p) => p.volta === ref.n) : null;
      for (const p of passagens) {
        p.deltaS = pRef && pRef.tempoS != null && p.tempoS != null ? r37(p.tempoS - pRef.tempoS) : null;
        if (pRef && pRef.freou && p.freou) {
          p.vsRef = {
            freouM: r18(p.inicio.m - pRef.inicio.m),
            // < 0 = pisou mais cedo que na referência
            distanciaM: r18(p.distanciaFrenagemM - pRef.distanciaFrenagemM),
            picoG: r23(p.picoG - pRef.picoG),
            kmhMin: p.minima && pRef.minima ? r18(p.minima.kmh - pRef.minima.kmh) : null
          };
        } else p.vsRef = null;
      }
      const nValidas = new Set(validas.map((v) => v.n));
      const pontos = passagens.filter((p) => nValidas.has(p.volta) && p.freou).map((p) => p.inicio.m);
      const consistencia = pontos.length >= 2 ? {
        voltas: pontos.length,
        cedoM: Math.min(...pontos),
        tardeM: Math.max(...pontos),
        faixaM: r18(Math.max(...pontos) - Math.min(...pontos))
      } : { voltas: pontos.length, cedoM: null, tardeM: null, faixaM: null };
      curvas.push({
        i,
        nome: tr.nome,
        tipoCurva: tr.tipoCurva || null,
        de: tr.de,
        ate: tr.ate,
        entrada: tr.entrada || null,
        apice: tr.apice || null,
        saida: tr.saida || null,
        passagens,
        consistencia,
        serie: series
      });
    });
    const voltas = voltasIn.map((v) => {
      const deltas = curvas.map((c) => (c.passagens.find((p) => p.volta === v.n) || {}).deltaS).filter((d) => d != null);
      return {
        n: v.n,
        tempoS: v.tempoS,
        descarte: v.descarte || null,
        valida: !v.descarte && Number.isFinite(v.tempoS),
        deltaMelhorS: ref && Number.isFinite(v.tempoS) ? r37(v.tempoS - ref.tempoS) : null,
        somaCurvasS: ref && deltas.length ? r37(deltas.reduce((s, d) => s + d, 0)) : null
      };
    });
    return {
      ok: true,
      motivo: null,
      temG: !!(pacote.sessao && pacote.sessao.temG),
      ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null,
      voltas,
      curvas,
      mapa: tracado(ref || voltasIn[0])
    };
  }

  // web/command-box/cerebro/cerebro-frenagem-trecho.js
  var PASSO_SERIE_M = 2;
  var ANTES_DO_PISOU_M = 40;
  var DEPOIS_DA_SAIDA_M = 10;
  var ATAQUE_FRAC = 0.8;
  var ATAQUE_BOM_S = 0.25;
  var ATAQUE_TIMIDO_S = 0.4;
  var PRESSAO_FIM_FRAC = 0.7;
  var QUADRATURA_FIRME = 0.75;
  var QUADRATURA_HESITANTE = 0.6;
  var ACAO_G = -0.12;
  var MIN_TENDENCIA = 25;
  var ROLAGEM_NORMAL_S = 0.3;
  var ROLAGEM_PERDA_S = 0.6;
  var ROLAGEM_PERDA_M = 15;
  var MEIO_DE_CURVA_FRAC = 0.85;
  var USO_DO_PNEU_CHEIO = 0.85;
  var SAIDA_VALE_FRAC = 0.03;
  var IGUAL_M = FREOU_NO_PONTO_M;
  var IGUAL_KMH = 0.5;
  var IGUAL_S = 0.04;
  var G02 = 9.80665;
  var FORCA_CHEIA_G = 0.8;
  var PONTOS_DA_BANDA = 13;
  var FILTRO_LEITURAS = 5;
  var TIROU_PE_G = -0.03;
  var TIROU_PE_MAX_S = 3;
  var DECIMO_S = 0.1;
  var TEMPO_ANTES_S = 0.5;
  var TEMPO_DEPOIS_S = 0.3;
  var PERDENDO_FOLGA_G = 0.02;
  var PERDENDO_CHEIO_G = 0.05;
  var r19 = (x) => Math.round(x * 10) / 10;
  var r24 = (x) => Math.round(x * 100) / 100;
  var r38 = (x) => Math.round(x * 1e3) / 1e3;
  var num6 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  function medianaMovel(xs) {
    const h = FILTRO_LEITURAS >> 1;
    return xs.map((_, k) => {
      const j = xs.slice(Math.max(0, k - h), k + h + 1).sort((a, b) => a - b);
      return j[Math.floor(j.length / 2)];
    });
  }
  function emM(pts, dEnt, m, campo) {
    if (m == null) return null;
    const d = dEnt + m;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (a.d <= d && b.d >= d && a[campo] != null && b[campo] != null) {
        const f = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
        return a[campo] + (b[campo] - a[campo]) * f;
      }
    }
    return null;
  }
  function serieDensa(pts, dEnt, deM, ateM) {
    const out = [];
    const comZ = pts.filter((q) => q.gl != null && q.z === true), fz = medianaMovel(comZ.map((q) => q.gl)), gfDe = new Map(comZ.map((q, k) => [q, fz[k]]));
    let j = 0;
    for (let m = Math.ceil(deM / PASSO_SERIE_M) * PASSO_SERIE_M; m <= ateM + 1e-9; m += PASSO_SERIE_M) {
      const d = dEnt + m;
      while (j < pts.length - 2 && pts[j + 1].d < d) j++;
      const a = pts[j], b = pts[j + 1];
      if (!a || !b || d < a.d - 0.5 || d > b.d + 0.5) continue;
      const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
      const kmh = a.kmh != null && b.kmh != null ? r19(a.kmh + (b.kmh - a.kmh) * f) : null;
      const g = a.gl != null && b.gl != null && a.z === true && b.z === true ? r24(a.gl + (b.gl - a.gl) * f) : null;
      const gf = gfDe.has(a) && gfDe.has(b) ? r38(gfDe.get(a) + (gfDe.get(b) - gfDe.get(a)) * f) : null;
      out.push({ m, kmh, g, gf });
    }
    return out;
  }
  function gMioloDaCurva(pts, dEnt, saidaM) {
    const naCurva = pts.filter((q) => q.ga != null && q.d - dEnt >= 0 && q.d - dEnt <= saidaM);
    const maior = Math.max(0, ...naCurva.map((q) => Math.abs(q.ga)));
    if (!(maior > 0)) return null;
    const miolo = naCurva.filter((q) => Math.abs(q.ga) >= maior * MEIO_DE_CURVA_FRAC);
    return r24(miolo.reduce((s, q) => s + Math.abs(q.ga), 0) / miolo.length);
  }
  function linhaDoTempo(comG, glF, iPis, acaoM, mDe, tPisou, picoQ, tSoltou, pisouM, soltouM) {
    if (iPis < 0 || tPisou == null || tSoltou == null) return null;
    let kToque = iPis;
    for (let k = iPis; k >= 0; k--) if (comG[k].gl > ACAO_G) {
      kToque = k;
      break;
    }
    const tToque = comG[kToque].t;
    let kTirou = kToque;
    for (let k = kToque; k >= 0 && tToque - comG[k].t <= TIROU_PE_MAX_S + 1e-9; k--) {
      if (glF[k] >= TIROU_PE_G) {
        kTirou = k;
        break;
      }
    }
    const t0 = comG[kTirou].t;
    const s = (t) => r24(t - t0) + 0;
    const marcos = {
      tirouPe: { s: 0, m: r19(mDe(comG[kTirou])), kmh: comG[kTirou].kmh == null ? null : r19(comG[kTirou].kmh) },
      toque: { s: s(tToque), m: acaoM },
      pisou: { s: s(tPisou), m: pisouM },
      pico: picoQ ? { s: s(picoQ.t), m: r19(mDe(picoQ)) } : null,
      soltou: { s: s(tSoltou), m: soltouM }
    };
    const deS = -TEMPO_ANTES_S, ateS = r19(tSoltou - t0 + TEMPO_DEPOIS_S);
    const nD = Math.round((ateS - deS) / DECIMO_S), linha = [];
    for (let k = 0; k < nD; k++) {
      const a = t0 + deS + k * DECIMO_S, b = a + DECIMO_S;
      const no = comG.filter((q) => q.t >= a - 1e-9 && q.t < b - 1e-9);
      linha.push({
        s: r19(deS + k * DECIMO_S) + 0,
        f: no.length ? r38(-no.reduce((x, q) => x + q.gl, 0) / no.length) + 0 : null,
        m: no.length ? r19(no.reduce((x, q) => x + mDe(q), 0) / no.length) : null
      });
    }
    const peFreioM = pisouM == null || marcos.tirouPe.m == null ? null : r19(pisouM - marcos.tirouPe.m) + 0;
    return { marcos, linha, deS, ateS, decimoS: DECIMO_S, peFreioM };
  }
  function medirPassagem2(v, tr, i) {
    const tv = Array.isArray(v.trechos) ? v.trechos[i] : null;
    const base = {
      volta: v.n,
      valida: !v.descarte && Number.isFinite(v.tempoS),
      tempoS: num6(tv && tv.tempoS),
      kmhEntrada: num6(tv && tv.kmhEntrada),
      kmhMin: num6(tv && tv.kmhMin),
      kmhSaida: num6(tv && tv.kmhSaida),
      gMiolo: null
    };
    const rc = v.perfil ? recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
    if (!rc) return { ...base, ok: false, motivo: "volta sem pontos neste trecho", rc: null };
    const saidaM = r19(rc.pts[rc.pts.length - 1].d - rc.dEnt);
    base.gMiolo = gMioloDaCurva(rc.pts, rc.dEnt, saidaM);
    const f = medirFrenagem(rc.pts, rc.dEnt);
    if (!f.ok) return { ...base, ok: false, motivo: f.motivo, rc, saidaM };
    const comG = rc.pts.filter((q) => q.gl != null);
    const t = (m) => emM(comG, rc.dEnt, m, "t");
    const kmh = (m) => {
      const k = emM(comG, rc.dEnt, m, "kmh");
      return k == null ? null : r19(k);
    };
    const minima = { m: f.minimaM, kmh: num6(f.kmhMin) };
    const retomada = f.retomadaM == null ? null : { m: f.retomadaM, kmh: kmh(f.retomadaM) };
    if (!f.freou) {
      return {
        ...base,
        ok: true,
        freou: false,
        rc,
        saidaM,
        pisou: null,
        pico: null,
        soltou: null,
        minima,
        retomada,
        duracaoS: null,
        duracaoM: null,
        intensidadeG: null,
        sustentou: null,
        ataqueS: null,
        perdeuKmh: null,
        rolagemS: null,
        rolagemM: null,
        rolagemCustaS: null,
        nivelRolagem: null,
        trail: false,
        fases: null,
        tempo: null
      };
    }
    const pisouM = f.inicioFreadaM, soltouM = f.soltouM != null ? f.soltouM : f.minimaM;
    const mDe = (q) => q.d - rc.dEnt;
    const glF = medianaMovel(comG.map((q) => q.gl));
    const fG = new Map(comG.map((q, k) => [q, glF[k]]));
    const naFreada = comG.filter((q) => mDe(q) >= pisouM - 0.05 && mDe(q) <= soltouM + 0.05);
    const picoQ = naFreada.reduce((a, q) => a == null || fG.get(q) < fG.get(a) ? q : a, null);
    const picoG = picoQ ? r24(fG.get(picoQ)) : num6(f.picoFreioG);
    const trancoG = naFreada.length ? r24(Math.min(...naFreada.map((q) => q.gl))) : null;
    let fimPressaoQ = null;
    if (picoQ) {
      for (const q of naFreada) if (q.d > picoQ.d && fG.get(q) > picoG * PRESSAO_FIM_FRAC) {
        fimPressaoQ = q;
        break;
      }
    }
    const fimPressaoM = fimPressaoQ ? r19(mDe(fimPressaoQ)) : soltouM;
    const naPressao = naFreada.filter((q) => mDe(q) <= fimPressaoM + 0.05);
    const intensidadeG = naPressao.length ? r24(naPressao.reduce((s, q) => s + q.gl, 0) / naPressao.length) : null;
    const alvo = picoG != null ? picoG * ATAQUE_FRAC : null;
    const qAtaque = alvo != null ? naFreada.find((q) => fG.get(q) <= alvo) : null;
    const iPis = comG.findIndex((q) => mDe(q) >= pisouM - 0.05);
    let acaoM = pisouM;
    for (let k = iPis; k >= 0; k--) {
      if (comG[k].gl > ACAO_G) {
        acaoM = r19(mDe(comG[k]));
        break;
      }
    }
    const tPisou = t(pisouM), tSoltou = t(soltouM), tFimP = t(fimPressaoM);
    const duracaoS = tPisou != null && tSoltou != null ? r24(tSoltou - tPisou) : null;
    const pressaoS = tPisou != null && tFimP != null ? r24(Math.max(0, tFimP - tPisou)) : null;
    const trailS = duracaoS != null && pressaoS != null ? r24(Math.max(0, duracaoS - pressaoS)) : null;
    const pisouKmh = kmh(pisouM), soltouKmh = kmh(soltouM);
    const fimRolM = retomada ? retomada.m : null;
    const tRet = fimRolM != null ? t(fimRolM) : null;
    const rolagemS = fimRolM != null && tSoltou != null && tRet != null ? r24(Math.max(0, tRet - tSoltou)) : null;
    const rolagemM = fimRolM != null ? r19(Math.max(0, fimRolM - soltouM)) : null;
    const gTot = comG.map((q) => Math.hypot(q.gl, q.ga != null ? q.ga : 0));
    const gTotF = medianaMovel(gTot);
    const gTotMax = gTotF.length ? Math.max(...gTotF) : null;
    const amostrasRol = [];
    if (rolagemS != null) {
      for (let k = 0; k < comG.length - 1; k++) {
        const m = mDe(comG[k]);
        if (m < soltouM || m > fimRolM) continue;
        amostrasRol.push([Math.min(0.5, comG[k + 1].t - comG[k].t), Math.max(0, comG[k + 1].d - comG[k].d), gTotF[k]]);
      }
    }
    const kRet = fimRolM != null ? kmh(fimRolM) : null;
    const perdaRolG = rolagemS != null && rolagemS > ROLAGEM_NORMAL_S && soltouKmh != null && kRet != null ? r38(kmhParaMs(soltouKmh - kRet) / rolagemS / G02) : null;
    const tempo = linhaDoTempo(comG, glF, iPis, acaoM, mDe, tPisou, picoQ, tSoltou, pisouM, soltouM);
    const sustentou = intensidadeG != null && picoG ? r24(intensidadeG / picoG) : null;
    const ataqueS = qAtaque && tPisou != null ? r24(Math.max(0, qAtaque.t - tPisou)) : null;
    const tEnt = t(0), tSai = t(saidaM);
    const corta = (a, b) => a != null && b != null ? r24(Math.max(0, b - a)) : null;
    const clamp = (x) => x == null || tEnt == null ? x : Math.max(tEnt, tSai != null ? Math.min(tSai, x) : x);
    const fases = tEnt != null && tSai != null ? {
      chegando: corta(tEnt, clamp(tPisou)),
      pressao: corta(clamp(tPisou), clamp(tFimP)),
      trail: corta(clamp(tFimP), clamp(tSoltou)),
      rolagem: corta(clamp(tSoltou), clamp(tRet != null ? tRet : tSai)),
      acelerando: tRet != null ? corta(clamp(tRet), tSai) : 0
    } : null;
    return {
      ...base,
      ok: true,
      freou: true,
      rc,
      saidaM,
      acao: { m: acaoM, kmh: kmh(acaoM) },
      pisou: { m: pisouM, kmh: pisouKmh },
      pico: picoQ ? { m: r19(mDe(picoQ)), g: picoG } : null,
      fimPressao: { m: fimPressaoM },
      soltou: { m: soltouM, kmh: soltouKmh },
      minima,
      retomada,
      duracaoS,
      duracaoM: r19(soltouM - pisouM),
      pressaoS,
      trailS,
      intensidadeG,
      picoG,
      trancoG,
      sustentou,
      nivelPisada: sustentou == null ? null : sustentou >= QUADRATURA_FIRME ? "firme" : sustentou < QUADRATURA_HESITANTE ? "hesitante" : "media",
      ataqueS,
      nivelAtaque: ataqueS == null ? null : ataqueS <= ATAQUE_BOM_S ? "bom" : ataqueS > ATAQUE_TIMIDO_S ? "timido" : "medio",
      perdeuKmh: pisouKmh != null && soltouKmh != null ? r19(pisouKmh - soltouKmh) : null,
      rolagemS,
      rolagemM,
      rolagemCustaS: null,
      rolagemCustaM: null,
      rolagemApontandoS: null,
      rolagemPerdendoS: null,
      perdaRolG,
      nivelRolagem: null,
      trail: !!f.trail,
      fases,
      tempo,
      _rol: amostrasRol,
      _gTotMax: gTotMax
    };
  }
  function ponderarRolagem(medidas) {
    const comMax = medidas.filter((p) => p._gTotMax != null);
    const base = comMax.some((p) => p.valida) ? comMax.filter((p) => p.valida) : comMax;
    const refG = base.length ? Math.max(...base.map((p) => p._gTotMax)) : null;
    const comPerda = medidas.filter((p) => p.freou && p.perdaRolG != null);
    const basePerda = comPerda.some((p) => p.valida) ? comPerda.filter((p) => p.valida) : comPerda;
    const perdaBase = basePerda.length ? Math.min(...basePerda.map((p) => p.perdaRolG)) : null;
    for (const p of medidas) {
      if (!p.freou || p.rolagemS == null || !Array.isArray(p._rol)) continue;
      let s = 0, m = 0;
      for (const [dt, dd3, g] of p._rol) {
        const peso = refG > 0 ? 1 - Math.min(1, g / (refG * USO_DO_PNEU_CHEIO)) : 1;
        s += dt * peso;
        m += dd3 * peso;
      }
      let custaS = Math.min(p.rolagemS, s), custaM = Math.min(p.rolagemM, m);
      const fator = p.perdaRolG != null && perdaBase != null ? Math.max(0, Math.min(1, (p.perdaRolG - perdaBase - PERDENDO_FOLGA_G) / PERDENDO_CHEIO_G)) : 0;
      const perdendoS = (p.rolagemS - custaS) * fator, perdendoM = (p.rolagemM - custaM) * fator;
      custaS += perdendoS;
      custaM += perdendoM;
      p.rolagemPerdendoS = r24(perdendoS);
      p.perdaRolAcimaG = p.perdaRolG != null && perdaBase != null ? r38(p.perdaRolG - perdaBase) : null;
      p.rolagemCustaS = r24(Math.min(p.rolagemS, custaS));
      p.rolagemCustaM = r19(Math.min(p.rolagemM, custaM));
      p.rolagemApontandoS = r24(Math.max(0, p.rolagemS - p.rolagemCustaS));
      p.nivelRolagem = p.rolagemCustaS > ROLAGEM_PERDA_S || p.rolagemCustaM > ROLAGEM_PERDA_M ? "perda" : p.rolagemCustaS > ROLAGEM_NORMAL_S ? "atencao" : "normal";
    }
    return refG == null ? null : r24(refG);
  }
  function reta(xs, ys) {
    const n = xs.length;
    if (n < 2) return null;
    const mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
    let sxx = 0, sxy = 0, syy = 0;
    for (let k = 0; k < n; k++) {
      sxx += (xs[k] - mx) ** 2;
      sxy += (xs[k] - mx) * (ys[k] - my);
      syy += (ys[k] - my) ** 2;
    }
    if (sxx < 1e-9) return null;
    const b = sxy / sxx;
    const sse = Math.max(0, syy - b * sxy);
    return { a: my - b * mx, b, r: syy > 1e-12 ? sxy / Math.sqrt(sxx * syy) : 0, n, mx, sxx, s: n > 2 ? Math.sqrt(sse / (n - 2)) : null };
  }
  function t95(gl) {
    const T = [
      null,
      12.706,
      4.303,
      3.182,
      2.776,
      2.571,
      2.447,
      2.365,
      2.306,
      2.262,
      2.228,
      2.201,
      2.179,
      2.16,
      2.145,
      2.131,
      2.12,
      2.11,
      2.101,
      2.093,
      2.086,
      2.08,
      2.074,
      2.069,
      2.064,
      2.06,
      2.056,
      2.052,
      2.048,
      2.045,
      2.042
    ];
    return gl >= 1 && gl < T.length ? T[gl] : 1.96;
  }
  function bandaDaReta(rt, de, ate, casas) {
    if (!rt || rt.s == null || !(ate > de)) return null;
    const tq = t95(rt.n - 2), out = [];
    const arred = casas === 1 ? r19 : casas === 2 ? r24 : r38;
    for (let k = 0; k < PONTOS_DA_BANDA; k++) {
      const m = de + (ate - de) * k / (PONTOS_DA_BANDA - 1);
      const y = rt.a + rt.b * m, e = tq * rt.s * Math.sqrt(1 / rt.n + (m - rt.mx) ** 2 / rt.sxx);
      out.push({ m: r19(m), y: arred(y), lo: arred(y - e), hi: arred(y + e) });
    }
    return out;
  }
  var fmtBR = (v, casas, sinal2) => {
    const s = Math.abs(v).toFixed(casas).replace(".", ",");
    return (v < 0 ? "−" : sinal2 && v > 0 ? "+" : "") + s;
  };
  function compararCom(p, ref, rotulo) {
    if (!p || !p.freou || !ref || !ref.freou || p.volta === ref.volta) return null;
    const dm = r19(p.pisou.m - ref.pisou.m), fora = freouForaDoPonto(dm);
    const dk = p.kmhSaida != null && ref.kmhSaida != null ? r19(p.kmhSaida - ref.kmhSaida) : null;
    const ds = p.tempoS != null && ref.tempoS != null ? r24(p.tempoS - ref.tempoS) : null;
    const partes = [fora ? "freou " + fmtBR(Math.abs(dm), 0) + " m " + (dm < 0 ? "antes" : "depois") : "freou no ponto"];
    if (dk != null) partes.push(Math.abs(dk) <= IGUAL_KMH ? "saída igual" : fmtBR(dk, 1, true) + " km/h");
    if (ds != null) partes.push(Math.abs(ds) <= IGUAL_S ? "tempo igual" : fmtBR(ds, 2, true) + " s");
    return {
      contra: ref.volta,
      rotulo,
      pisouM: dm,
      foraDoPonto: fora,
      kmhSaida: dk,
      tempoS: ds,
      texto: "V" + p.volta + " × V" + ref.volta + ": " + partes.join(" · ")
    };
  }
  function vereditoDoTrecho(td, pTempo, pSaida, faixa, nFrearam) {
    if (!nFrearam) return { tipo: "sem", texto: "Nenhuma volta freou neste trecho." };
    const m = (p) => fmtBR(p.pisou.m, 0) + " m";
    const faixaTxt = faixa ? " Faixa-alvo: " + fmtBR(faixa.deM, 0) + " a " + fmtBR(faixa.ateM, 0) + " m." : "";
    if (td.vale) {
      const igualK = Math.abs(td.saidaPor10m) <= IGUAL_KMH, igualS = Math.abs(td.tempoPor10m) <= IGUAL_S;
      const txt = igualK && igualS ? "Tendência (" + td.n + " voltas): o ponto de frenagem não mudou a saída nem o tempo do trecho." : "Tendência (" + td.n + " voltas): frear 10 m mais tarde deu " + (igualK ? "a mesma saída" : fmtBR(td.saidaPor10m, 1, true) + " km/h na saída") + " e " + (igualS ? "o mesmo tempo" : fmtBR(td.tempoPor10m, 2, true) + " s no trecho") + ".";
      return { tipo: "tendencia", texto: txt + faixaTxt };
    }
    let ref = "";
    if (pTempo && pSaida && pTempo.volta === pSaida.volta) ref = " A V" + pTempo.volta + " fez o melhor tempo e a melhor saída pisando a " + m(pTempo) + ".";
    else {
      if (pTempo) ref += " Melhor tempo: V" + pTempo.volta + ", pisou a " + m(pTempo) + ".";
      if (pSaida) ref += " Melhor saída: V" + pSaida.volta + ", pisou a " + m(pSaida) + ".";
    }
    return { tipo: "observacao", texto: "Observação, não regra (" + td.n + " de " + td.minimo + " voltas)." + ref + faixaTxt };
  }
  function analisarFrenagemPorTrecho(pacote) {
    const voltasIn = pacote && Array.isArray(pacote.voltas) ? pacote.voltas : [];
    const lista = pacote && pacote.trechos && Array.isArray(pacote.trechos.lista) ? pacote.trechos.lista : [];
    const temG = !!(pacote && pacote.sessao && pacote.sessao.temG);
    const validas = voltasIn.filter((v) => !v.descarte && Number.isFinite(v.tempoS));
    const ref = validas.reduce((a, v) => a == null || v.tempoS < a.tempoS ? v : a, null);
    const voltas = voltasIn.map((v) => ({
      n: v.n,
      tempoS: num6(v.tempoS),
      valida: !v.descarte && Number.isFinite(v.tempoS),
      descarte: v.descarte || null,
      deltaMelhorS: ref && Number.isFinite(v.tempoS) ? r38(v.tempoS - ref.tempoS) : null
    }));
    const vazio = (motivo) => ({ ok: false, motivo, temG, ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null, voltas, trechos: [] });
    if (!voltasIn.length) return vazio("nenhuma volta fechada");
    if (!lista.some((t) => t.tipo === "curva")) return vazio("pista sem curvas cadastradas (trechos da metodologia)");
    const trechos = [];
    lista.forEach((tr, i) => {
      if (tr.tipo !== "curva") return;
      const medidas = voltasIn.map((v) => medirPassagem2(v, tr, i));
      const aderenciaG = ponderarRolagem(medidas);
      const comSaida = medidas.filter((p) => p.valida && p.kmhSaida != null);
      const comTempo = medidas.filter((p) => p.valida && p.tempoS != null);
      const mSaida = comSaida.reduce((a, p) => a == null || p.kmhSaida > a.kmhSaida ? p : a, null);
      const mTempo = comTempo.reduce((a, p) => a == null || p.tempoS < a.tempoS ? p : a, null);
      const pSaida = mSaida && mSaida.freou ? mSaida : null, pTempo = mTempo && mTempo.freou ? mTempo : null;
      const saidaVale = !!(mSaida && mTempo && mSaida.tempoS != null && mSaida.tempoS <= mTempo.tempoS * (1 + SAIDA_VALE_FRAC));
      let apiceM = null;
      const base = mTempo && mTempo.rc ? mTempo : medidas.find((p) => p.rc);
      if (tr.apice && base && base.rc) {
        let best = null;
        for (const q of base.rc.pts) if (q.x != null) {
          const dd3 = Math.hypot(q.x - tr.apice.x, q.y - tr.apice.y);
          if (best == null || dd3 < best.dd) best = { dd: dd3, q };
        }
        if (best) apiceM = r19(best.q.d - base.rc.dEnt);
      }
      const pisadas = medidas.filter((p) => p.freou).map((p) => p.pisou.m);
      const deM = Math.max(-ANTES_DA_ENTRADA_M, Math.floor(((pisadas.length ? Math.min(...pisadas) : -60) - ANTES_DO_PISOU_M) / 10) * 10);
      const saidas = medidas.filter((p) => p.saidaM != null).map((p) => p.saidaM);
      const ateM = Math.ceil(((saidas.length ? Math.max(...saidas) : 150) + DEPOIS_DA_SAIDA_M) / 10) * 10;
      const series = [];
      let kmhMin = Infinity, kmhMax = -Infinity, gMin = Infinity, gMax = -Infinity;
      for (const p of medidas) {
        if (!p.rc) continue;
        const pts = serieDensa(p.rc.pts, p.rc.dEnt, deM, ateM);
        for (const q of pts) {
          if (q.kmh != null) {
            kmhMin = Math.min(kmhMin, q.kmh);
            kmhMax = Math.max(kmhMax, q.kmh);
          }
          if (q.g != null) {
            gMin = Math.min(gMin, q.g);
            gMax = Math.max(gMax, q.g);
          }
        }
        series.push({ volta: p.volta, pts });
      }
      const passagens = medidas.map(({ rc, _rol, _gTotMax, ...p }) => ({
        ...p,
        vsSaida: pSaida && p.freou ? {
          pisouM: r19(p.pisou.m - pSaida.pisou.m),
          foraDoPonto: freouForaDoPonto(p.pisou.m - pSaida.pisou.m),
          kmhSaida: p.kmhSaida != null ? r19(p.kmhSaida - pSaida.kmhSaida) : null,
          intensidadeG: p.intensidadeG != null && pSaida.intensidadeG != null ? r24(p.intensidadeG - pSaida.intensidadeG) : null,
          duracaoS: p.duracaoS != null && pSaida.duracaoS != null ? r24(p.duracaoS - pSaida.duracaoS) : null
        } : null,
        vsTempo: pTempo && p.freou ? {
          pisouM: r19(p.pisou.m - pTempo.pisou.m),
          foraDoPonto: freouForaDoPonto(p.pisou.m - pTempo.pisou.m),
          tempoS: p.tempoS != null ? r38(p.tempoS - pTempo.tempoS) : null,
          intensidadeG: p.intensidadeG != null && pTempo.intensidadeG != null ? r24(p.intensidadeG - pTempo.intensidadeG) : null,
          duracaoS: p.duracaoS != null && pTempo.duracaoS != null ? r24(p.duracaoS - pTempo.duracaoS) : null
        } : null
      }));
      const amostra = passagens.filter((p) => p.valida && p.freou && p.kmhSaida != null && p.tempoS != null);
      const xs = amostra.map((p) => p.pisou.m);
      const rs = reta(xs, amostra.map((p) => p.kmhSaida)), rt = reta(xs, amostra.map((p) => p.tempoS));
      const tendencia = {
        n: amostra.length,
        minimo: MIN_TENDENCIA,
        vale: amostra.length >= MIN_TENDENCIA,
        // por 10 m mais TARDE (+10 m na pisada): quanto muda a saída (km/h) e o tempo (s)
        saidaPor10m: amostra.length >= MIN_TENDENCIA && rs ? r19(rs.b * 10) : null,
        rSaida: amostra.length >= MIN_TENDENCIA && rs ? r24(rs.r) : null,
        tempoPor10m: amostra.length >= MIN_TENDENCIA && rt ? r38(rt.b * 10) : null,
        rTempo: amostra.length >= MIN_TENDENCIA && rt ? r24(rt.r) : null,
        faltam: Math.max(0, MIN_TENDENCIA - amostra.length),
        bandaSaida: amostra.length >= MIN_TENDENCIA ? bandaDaReta(rs, Math.min(...xs), Math.max(...xs), 1) : null,
        bandaTempo: amostra.length >= MIN_TENDENCIA ? bandaDaReta(rt, Math.min(...xs), Math.max(...xs), 2) : null
      };
      const refs = [pTempo, pSaida].filter(Boolean);
      const faixaAlvo = refs.length ? {
        deM: r19(Math.min(...refs.map((q) => q.pisou.m)) - FREOU_NO_PONTO_M),
        ateM: r19(Math.max(...refs.map((q) => q.pisou.m)) + FREOU_NO_PONTO_M),
        voltas: [...new Set(refs.map((q) => q.volta))]
      } : null;
      const frearam = passagens.filter((p) => p.freou);
      const rolou = frearam.filter((p) => p.nivelRolagem === "atencao" || p.nivelRolagem === "perda");
      const pior = rolou.reduce((a, p) => a == null || (p.rolagemCustaS ?? 0) > (a.rolagemCustaS ?? 0) || (p.rolagemCustaS ?? 0) === (a.rolagemCustaS ?? 0) && (p.rolagemCustaM ?? 0) > (a.rolagemCustaM ?? 0) ? p : a, null);
      for (const p of passagens) {
        p.forca = p.freou && p.intensidadeG != null ? r24(Math.min(1, Math.abs(p.intensidadeG) / FORCA_CHEIA_G)) : null;
        p.naFaixa = faixaAlvo && p.freou ? p.pisou.m >= faixaAlvo.deM - 1e-9 && p.pisou.m <= faixaAlvo.ateM + 1e-9 : null;
        p.comparacao = pTempo && p.volta !== pTempo.volta ? compararCom(p, pTempo, "melhor tempo") : pSaida && p.volta !== pSaida.volta ? compararCom(p, pSaida, "melhor saída") : null;
      }
      const leitura = {
        veredito: vereditoDoTrecho(tendencia, pTempo, pSaida, faixaAlvo, frearam.length),
        faixaAlvo,
        piorRolagem: pior ? {
          volta: pior.volta,
          s: pior.rolagemCustaS,
          m: pior.rolagemCustaM,
          nivel: pior.nivelRolagem,
          totalS: pior.rolagemS,
          apontandoS: pior.rolagemApontandoS,
          perdendoS: pior.rolagemPerdendoS
        } : null,
        ultimaVolta: frearam.length ? Math.max(...frearam.map((p) => p.volta)) : null
      };
      trechos.push({
        i,
        nome: tr.nome,
        de: tr.de,
        ate: tr.ate,
        aderenciaG,
        eixo: {
          deM,
          ateM,
          kmhMin: Number.isFinite(kmhMin) ? kmhMin : null,
          kmhMax: Number.isFinite(kmhMax) ? kmhMax : null,
          gMin: Number.isFinite(gMin) ? gMin : null,
          gMax: Number.isFinite(gMax) ? gMax : null
        },
        apiceM,
        saidaM: base ? base.saidaM : null,
        melhorSaida: mSaida ? {
          volta: mSaida.volta,
          kmh: mSaida.kmhSaida,
          freou: !!mSaida.freou,
          vale: saidaVale,
          tempoS: mSaida.tempoS
        } : null,
        melhorTempo: mTempo ? { volta: mTempo.volta, s: mTempo.tempoS, freou: !!mTempo.freou } : null,
        mesmaVolta: !!(mSaida && mTempo && mSaida.volta === mTempo.volta),
        igual: { m: IGUAL_M, kmh: IGUAL_KMH, s: IGUAL_S },
        passagens,
        series,
        tendencia,
        ...leitura
      });
    });
    return { ok: true, motivo: null, temG, ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null, voltas, trechos };
  }
  var OUTRAS_SESSOES_MAX = 20;
  function extratoFrenagem(pacote) {
    const out = {};
    for (const t of pacote && pacote.trechos || []) {
      const ps = (t.passagens || []).filter((p) => p.freou && p.pisou && Number.isFinite(p.pisou.m)).map((p) => ({ volta: p.volta, m: p.pisou.m, kmhSaida: num6(p.kmhSaida), tempoS: num6(p.tempoS), valida: !!p.valida }));
      if (ps.length) out[t.nome] = ps;
    }
    return out;
  }
  function juntarOutrasSessoes(lista, idAtual) {
    const sessoes = [], porTrecho = {};
    let voltas = 0;
    for (const x of lista || []) {
      if (!x || !x.extrato || idAtual && x.id === idAtual) continue;
      let n = 0;
      for (const [nome, ps] of Object.entries(x.extrato)) {
        const alvo = porTrecho[nome] || (porTrecho[nome] = []);
        for (const p of ps) {
          alvo.push({ sessao: x.id, rotulo: x.rotulo || x.id, ...p });
          n++;
        }
      }
      if (n) {
        sessoes.push({ id: x.id, rotulo: x.rotulo || x.id, voltas: n });
        voltas += n;
      }
    }
    return { sessoes, porTrecho, voltas, nSessoes: sessoes.length };
  }
  function rankingRolagem(fr) {
    const vazio = { ok: false, porCurva: [], somaS: null, metaS: ROLAGEM_NORMAL_S, perdaS: ROLAGEM_PERDA_S, perdaM: ROLAGEM_PERDA_M };
    if (!fr || !fr.ok || !Array.isArray(fr.trechos)) return vazio;
    const med = (xs) => {
      if (!xs.length) return null;
      const a = xs.slice().sort((x, y) => x - y), k = a.length >> 1;
      return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
    };
    const porCurva = fr.trechos.map((t) => {
      const ps = t.passagens.filter((p) => p.valida && p.freou && p.rolagemCustaS != null);
      const medianaS = ps.length ? r24(med(ps.map((p) => p.rolagemCustaS))) : null;
      const medianaM = ps.length ? r19(med(ps.map((p) => p.rolagemCustaM))) : null;
      const medianaTotalS = ps.length ? r24(med(ps.map((p) => p.rolagemS))) : null;
      const medianaApontandoS = ps.length ? r24(med(ps.map((p) => p.rolagemApontandoS))) : null;
      const medianaPerdendoS = ps.length ? r24(med(ps.map((p) => p.rolagemPerdendoS || 0))) : null;
      const ult = ps.reduce((a, p) => a == null || p.volta > a.volta ? p : a, null);
      const nivel = medianaS == null ? null : medianaS > ROLAGEM_PERDA_S || medianaM > ROLAGEM_PERDA_M ? "perda" : medianaS > ROLAGEM_NORMAL_S ? "atencao" : "normal";
      const voltas = ps.slice().sort((a, b) => a.volta - b.volta).map((p) => ({
        volta: p.volta,
        custaS: p.rolagemCustaS,
        totalS: p.rolagemS,
        nivel: p.nivelRolagem,
        intensidadeG: p.intensidadeG ?? null,
        fases: p.fases || null,
        ultima: !!ult && p.volta === ult.volta
      }));
      return {
        i: t.i,
        nome: t.nome,
        n: ps.length,
        medianaS,
        medianaM,
        medianaTotalS,
        medianaApontandoS,
        medianaPerdendoS,
        aderenciaG: t.aderenciaG ?? null,
        nivel,
        ultima: ult ? { volta: ult.volta, s: ult.rolagemCustaS, m: ult.rolagemCustaM, totalS: ult.rolagemS, perdendoS: ult.rolagemPerdendoS } : null,
        voltas
      };
    });
    porCurva.sort((a, b) => (b.medianaS == null ? -1 : b.medianaS) - (a.medianaS == null ? -1 : a.medianaS) || a.i - b.i);
    const comM = porCurva.filter((c) => c.medianaS != null);
    return {
      ok: comM.length > 0,
      porCurva,
      somaS: comM.length ? r24(comM.reduce((s, c) => s + c.medianaS, 0)) : null,
      somaTotalS: comM.length ? r24(comM.reduce((s, c) => s + (c.medianaTotalS || 0), 0)) : null,
      ponderada: true,
      metaS: ROLAGEM_NORMAL_S,
      perdaS: ROLAGEM_PERDA_S,
      perdaM: ROLAGEM_PERDA_M
    };
  }

  // web/command-box/cerebro/cerebro-frenagem-custo.js
  var PONTOS_DA_PARABOLA = 25;
  var MELHORES_NA_TELA = 5;
  var MIN_VOLTAS_G_IDEAL = 5;
  var TOLERANCIA_SAIDA_KMH = 1;
  var PRIORIDADE_FOLGA = 0.15;
  var r110 = (x) => Math.round(x * 10) / 10;
  var r25 = (x) => Math.round(x * 100) / 100;
  var r39 = (x) => Math.round(x * 1e3) / 1e3;
  var r4 = (x) => Math.round(x * 1e4) / 1e4;
  var num7 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  function idxP(perfil, alvo, de = 0) {
    for (let k = de; k < perfil.length; k++) if (perfil[k].p >= alvo) return k;
    return -1;
  }
  function emD(perfil, d, campo) {
    if (!perfil.length || d < perfil[0].d - 0.5 || d > perfil[perfil.length - 1].d + 0.5) return null;
    let lo = 0, hi = perfil.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (perfil[m].d <= d) lo = m;
      else hi = m;
    }
    const a = perfil[lo], b = perfil[hi];
    if (a[campo] == null || b[campo] == null) return null;
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    return a[campo] + (b[campo] - a[campo]) * f;
  }
  function parabola(xs, ys) {
    const n = xs.length;
    if (n < 3) return null;
    let s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
    for (let k = 0; k < n; k++) {
      const x = xs[k], y = ys[k], x2 = x * x;
      s1 += x;
      s2 += x2;
      s3 += x2 * x;
      s4 += x2 * x2;
      t0 += y;
      t1 += x * y;
      t2 += x2 * y;
    }
    const M = [[n, s1, s2, t0], [s1, s2, s3, t1], [s2, s3, s4, t2]];
    for (let c = 0; c < 3; c++) {
      let p = c;
      for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < 3; r++) if (r !== c) {
        const f = M[r][c] / M[c][c];
        for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k];
      }
    }
    return { a: M[0][3] / M[0][0], b: M[1][3] / M[1][1], c: M[2][3] / M[2][2] };
  }
  function medirJanela(v, tr, prox, iniM, fimProxM) {
    const perfil = Array.isArray(v.perfil) ? v.perfil : null;
    if (!perfil || perfil.length < 3) return null;
    const iEnt = idxP(perfil, tr.de);
    if (iEnt < 0) return null;
    const dEnt = perfil[iEnt].d;
    const iSai = idxP(perfil, tr.ate, iEnt);
    if (iSai < 0) return null;
    const dSai = perfil[iSai].d;
    let dFim;
    if (prox) {
      const iEntP = idxP(perfil, prox.de, iSai);
      if (iEntP < 0) return null;
      dFim = perfil[iEntP].d + fimProxM;
    } else dFim = perfil[perfil.length - 1].d;
    const dIni = dEnt + iniM;
    if (!(dFim > dSai && dSai > dIni)) return null;
    const tIni = emD(perfil, dIni, "t"), tSai = emD(perfil, dSai, "t"), tFim = emD(perfil, dFim, "t");
    if (tIni == null || tSai == null || tFim == null) return null;
    const kmhSai = emD(perfil, dSai, "kmh"), kmhFim = emD(perfil, dFim, "kmh");
    const retaS = tFim - tSai, retaM = dFim - dSai;
    return {
      curvaS: tSai - tIni,
      retaS,
      totalS: tFim - tIni,
      retaM,
      kmhSaida: kmhSai,
      kmhFim,
      kmhMediaReta: retaS > 0 ? msParaKmh(retaM / retaS) : null,
      dEnt,
      perfil
    };
  }
  function noMapa(perfil, dEnt, m) {
    const d = dEnt + m, x = emD(perfil, d, "x"), y = emD(perfil, d, "y");
    return x == null || y == null ? null : { x: r110(x), y: r110(y) };
  }
  function analisarPontoIdeal(pagina, frenagem) {
    const lista = pagina && pagina.trechos && Array.isArray(pagina.trechos.lista) ? pagina.trechos.lista : [];
    const voltasIn = pagina && Array.isArray(pagina.voltas) ? pagina.voltas : [];
    const vazio = (motivo) => ({ ok: false, motivo, minimo: MIN_TENDENCIA, igualS: IGUAL_S, trechos: [], resumo: null });
    if (!frenagem || !frenagem.ok) return vazio(frenagem && frenagem.motivo ? frenagem.motivo : "a Frenagem ainda não tem pacote");
    if (!voltasIn.length) return vazio("nenhuma volta fechada");
    const curvas = frenagem.trechos;
    const maisCedo = new Map(curvas.map((tf) => {
      const ps = tf.passagens.filter((p) => p.valida && p.freou && p.pisou).map((p) => p.pisou.m);
      return [tf.i, ps.length ? Math.min(...ps) : null];
    }));
    const trechos = [];
    for (let k = 0; k < curvas.length; k++) {
      const tf = curvas[k], tr = lista[tf.i];
      if (!tr) continue;
      const seguinte = curvas[k + 1] || null;
      const prox = seguinte ? lista[seguinte.i] : null;
      const cedoAqui = maisCedo.get(tf.i), cedoProx = seguinte ? maisCedo.get(seguinte.i) : null;
      const iniM = cedoAqui != null && cedoAqui < 0 ? cedoAqui : 0;
      const fimProxM = cedoProx != null ? cedoProx : 0;
      const passagens = [];
      for (const pf of tf.passagens) {
        const v = voltasIn.find((q) => q.n === pf.volta);
        const j = v ? medirJanela(v, tr, prox, iniM, fimProxM) : null;
        passagens.push({
          volta: pf.volta,
          valida: !!pf.valida,
          freou: !!pf.freou,
          pisouM: pf.freou && pf.pisou ? r110(pf.pisou.m) : null,
          // ideal teórico (10/11): velocidade na linha de entrada e na pisada, tempo de pé no freio e pico de G (da Frenagem)
          kmhEntrada: num7(pf.kmhEntrada),
          pisouKmh: pf.freou && pf.pisou ? num7(pf.pisou.kmh) : null,
          freioS: pf.freou ? num7(pf.duracaoS) : null,
          picoG: pf.freou ? num7(pf.picoG) : null,
          gMiolo: num7(pf.gMiolo),
          kmhSaida: num7(pf.kmhSaida) != null ? num7(pf.kmhSaida) : j && j.kmhSaida != null ? r110(j.kmhSaida) : null,
          // a MESMA saída da Frenagem
          kmhFim: j && j.kmhFim != null ? r110(j.kmhFim) : null,
          curvaS: j ? r39(j.curvaS) : null,
          retaS: j ? r39(j.retaS) : null,
          totalS: j ? r39(j.totalS) : null,
          _j: j
        });
      }
      const ok = passagens.filter((p) => p.valida && p.totalS != null);
      const melhor = ok.reduce((a, p) => a == null || p.totalS < a.totalS ? p : a, null);
      const pesos = ok.map((p) => p._j && p._j.kmhMediaReta ? p._j.retaS / p._j.kmhMediaReta : null).filter((x) => x != null).sort((a, b) => a - b);
      const peso = pesos.length ? pesos[Math.floor(pesos.length / 2)] : null;
      const retaM = ok.length ? ok.map((p) => p._j.retaM).sort((a, b) => a - b)[Math.floor(ok.length / 2)] : null;
      for (const p of passagens) {
        p.deltaS = melhor && p.totalS != null ? r39(p.totalS - melhor.totalS) : null;
        p.empate = p.deltaS != null && p !== melhor && p.valida && p.deltaS <= IGUAL_S + 1e-9;
        p.melhor = p === melhor;
      }
      const amostra = ok.filter((p) => p.freou && p.pisouM != null);
      const xs = amostra.map((p) => p.pisouM), ys = amostra.map((p) => p.totalS);
      const vale = amostra.length >= MIN_TENDENCIA;
      let tendencia = {
        n: amostra.length,
        minimo: MIN_TENDENCIA,
        vale,
        faltam: Math.max(0, MIN_TENDENCIA - amostra.length),
        forma: null,
        idealM: null,
        faixa: null,
        curva: null
      };
      if (vale) {
        const lo = Math.min(...xs), hi = Math.max(...xs);
        const pb = parabola(xs, ys);
        const f = pb ? (x) => pb.a + pb.b * x + pb.c * x * x : null;
        if (f && hi > lo) {
          const curva = [];
          for (let q = 0; q < PONTOS_DA_PARABOLA; q++) {
            const x = lo + (hi - lo) * q / (PONTOS_DA_PARABOLA - 1);
            curva.push({ m: r110(x), s: r39(f(x)) });
          }
          const minPt = curva.reduce((a, c) => c.s < a.s ? c : a);
          const dentro2 = curva.filter((c) => c.s <= minPt.s + IGUAL_S);
          const verticeDentro = pb.c > 0 && -pb.b / (2 * pb.c) > lo && -pb.b / (2 * pb.c) < hi;
          tendencia = {
            ...tendencia,
            forma: verticeDentro ? "vale" : minPt.m >= hi - 1e-9 ? "mais-tarde" : minPt.m <= lo + 1e-9 ? "mais-cedo" : "plana",
            idealM: r110(minPt.m),
            faixa: { deM: r110(Math.min(...dentro2.map((c) => c.m))), ateM: r110(Math.max(...dentro2.map((c) => c.m))) },
            curva
          };
        }
      }
      const faixaObs = melhor && melhor.pisouM != null ? { deM: r110(melhor.pisouM - FREOU_NO_PONTO_M), ateM: r110(melhor.pisouM + FREOU_NO_PONTO_M) } : null;
      const ultima = ok.reduce((a, p) => a == null || p.volta > a.volta ? p : a, null);
      const deixouS = ultima && melhor ? r39(ultima.totalS - melhor.totalS) : null;
      const cinco = ok.slice().sort((a, b) => a.totalS - b.totalS || a.volta - b.volta).slice(0, MELHORES_NA_TELA).map((p) => p.volta);
      const ultimas = ok.slice().sort((a, b) => a.volta - b.volta).slice(-MELHORES_NA_TELA).map((p) => p.volta);
      const comp = ok.filter((p) => p.curvaS != null && p.kmhSaida != null);
      let compromisso = null;
      if (comp.length && peso) {
        const cs = comp.map((p) => p.curvaS), ks = comp.map((p) => p.kmhSaida);
        const pad = (a, b, m) => [a - Math.max(m, (b - a) * 0.25), b + Math.max(m, (b - a) * 0.25)];
        const [sDe, sAte] = pad(Math.min(...cs), Math.max(...cs), 0.1);
        const [kDe, kAte] = pad(Math.min(...ks), Math.max(...ks), 1);
        const c5 = comp.filter((p) => cinco.includes(p.volta));
        const [s5De, s5Ate] = pad(Math.min(...c5.map((p) => p.curvaS)), Math.max(...c5.map((p) => p.curvaS)), 0.1);
        const [k5De, k5Ate] = pad(Math.min(...c5.map((p) => p.kmhSaida)), Math.max(...c5.map((p) => p.kmhSaida)), 1);
        const u5 = comp.filter((p) => ultimas.includes(p.volta) || melhor && p.volta === melhor.volta);
        const caixaDe = (xs2) => {
          const [sD, sA] = pad(Math.min(...xs2.map((p) => p.curvaS)), Math.max(...xs2.map((p) => p.curvaS)), 0.1);
          const [kD, kA] = pad(Math.min(...xs2.map((p) => p.kmhSaida)), Math.max(...xs2.map((p) => p.kmhSaida)), 1);
          return { sDe: r25(sD), sAte: r25(sA), kDe: r110(kD), kAte: r110(kA) };
        };
        const base = melhor && melhor.curvaS != null && melhor.kmhSaida != null ? melhor.curvaS - peso * melhor.kmhSaida : cs[0] - peso * ks[0];
        const linhas = [];
        for (let q = -6; q <= 6; q++) linhas.push({ deltaS: r110(q * 0.1), c: r4(base + q * 0.1) });
        compromisso = {
          sDe: r25(sDe),
          sAte: r25(sAte),
          kDe: r110(kDe),
          kAte: r110(kAte),
          kmhPorS: r110(1 / peso),
          linhas,
          cinco: c5.length ? { sDe: r25(s5De), sAte: r25(s5Ate), kDe: r110(k5De), kAte: r110(k5Ate) } : null,
          ultimas: u5.length ? caixaDe(u5) : null
        };
      }
      const mIdeal = tendencia.idealM != null ? tendencia.idealM : melhor && melhor.pisouM != null ? melhor.pisouM : null;
      const jRef = melhor && melhor._j ? melhor._j : null;
      const mapa2 = {
        entrada: tr.entrada ? { x: tr.entrada.x, y: tr.entrada.y } : null,
        apice: tr.apice ? { x: tr.apice.x, y: tr.apice.y } : null,
        ideal: jRef && mIdeal != null ? noMapa(jRef.perfil, jRef.dEnt, mIdeal) : null,
        faixa: jRef && (tendencia.faixa || faixaObs) ? [noMapa(jRef.perfil, jRef.dEnt, (tendencia.faixa || faixaObs).deM), noMapa(jRef.perfil, jRef.dEnt, (tendencia.faixa || faixaObs).ateM)] : null
      };
      const gIdeal = gIdealDoTrecho(ok, ultima);
      trechos.push({
        i: tf.i,
        nome: tf.nome,
        ateNome: prox ? prox.nome : "CHEGADA",
        gIdeal,
        janela: { iniM: r110(iniM), fimProxM: prox ? r110(fimProxM) : null, retaM: retaM != null ? Math.round(retaM) : null },
        peso: peso != null ? r4(peso) : null,
        pesoRel: null,
        prioridade: null,
        melhor: melhor ? { volta: melhor.volta, pisouM: melhor.pisouM, totalS: melhor.totalS, kmhSaida: melhor.kmhSaida, curvaS: melhor.curvaS, retaS: melhor.retaS } : null,
        ultima: ultima ? { volta: ultima.volta, totalS: ultima.totalS, deixouS } : null,
        faixa: tendencia.faixa || faixaObs,
        tendencia,
        compromisso,
        mapa: mapa2,
        cinco,
        ultimas,
        validas: ok.length,
        passagens: passagens.map(({ _j, ...p }) => p),
        tendenciaVoltas: ok.slice().sort((a, b) => a.volta - b.volta).map((p) => ({ volta: p.volta, totalS: p.totalS, deltaS: p.deltaS }))
      });
    }
    const comPeso = trechos.filter((t) => t.peso != null).sort((a, b) => a.peso - b.peso);
    const med = comPeso.length ? comPeso.length % 2 ? comPeso[(comPeso.length - 1) / 2].peso : (comPeso[comPeso.length / 2 - 1].peso + comPeso[comPeso.length / 2].peso) / 2 : null;
    for (const t of comPeso) {
      t.prioridade = comPeso.length < 3 ? "equilibrio" : t.peso >= med * (1 + PRIORIDADE_FOLGA) ? "saida" : t.peso <= med * (1 - PRIORIDADE_FOLGA) ? "tempo" : "equilibrio";
      t.pesoRel = r25(t.peso / med);
    }
    for (const t of trechos) t.veredito = vereditoDoTrecho2(t);
    const somados = trechos.filter((t) => t.ultima && t.ultima.deixouS != null);
    const resumo2 = {
      deixouS: somados.length ? r25(somados.reduce((s, t) => s + t.ultima.deixouS, 0)) : null,
      ultimaVolta: somados.length ? Math.max(...somados.map((t) => t.ultima.volta)) : null,
      pesoMediano: med != null ? r4(med) : null,
      maiorPeso: comPeso.length ? { nome: comPeso[comPeso.length - 1].nome, peso: comPeso[comPeso.length - 1].peso } : null,
      menorPeso: comPeso.length ? { nome: comPeso[0].nome, peso: comPeso[0].peso } : null
    };
    return {
      ok: trechos.length > 0,
      motivo: trechos.length ? null : "nenhuma curva medida",
      minimo: MIN_TENDENCIA,
      igualS: IGUAL_S,
      trechos,
      resumo: resumo2,
      rolagem: rankingRolagem(frenagem)
    };
  }
  function gIdealDoTrecho(ok, ultima) {
    const pontos = (ok || []).filter((p) => p.gMiolo != null && p.kmhSaida != null).map((p) => ({ volta: p.volta, g: r25(p.gMiolo), kmh: r110(p.kmhSaida) })).sort((a, b) => a.volta - b.volta);
    const n = pontos.length, base = {
      n,
      minimo: MIN_VOLTAS_G_IDEAL,
      vale: false,
      faltam: Math.max(0, MIN_VOLTAS_G_IDEAL - n),
      motivo: null,
      pontos,
      gTopo: null,
      kmhTopo: null,
      faixa: null,
      curva: null,
      ultima: null
    };
    if (n < MIN_VOLTAS_G_IDEAL) return { ...base, motivo: "aprendendo" };
    const pb = parabola(pontos.map((p) => p.g), pontos.map((p) => p.kmh));
    if (!pb || !(pb.c < 0)) return { ...base, motivo: "sem topo" };
    const f = (g) => pb.a + pb.b * g + pb.c * g * g;
    const gTopo = -pb.b / (2 * pb.c), kmhTopo = f(gTopo), meia = Math.sqrt(TOLERANCIA_SAIDA_KMH / -pb.c);
    const faixa = [gTopo - meia, gTopo + meia];
    const gs = pontos.map((p) => p.g), lo = Math.min(...gs, faixa[0]), hi = Math.max(...gs, faixa[1]);
    const curva = [];
    for (let q = 0; q < PONTOS_DA_PARABOLA; q++) {
      const g = lo + (hi - lo) * q / (PONTOS_DA_PARABOLA - 1);
      curva.push({ g: r39(g), kmh: r110(f(g)) });
    }
    const pu = ultima ? pontos.find((p) => p.volta === ultima.volta) : null;
    return {
      ...base,
      vale: true,
      gTopo: r25(gTopo),
      kmhTopo: r110(kmhTopo),
      faixa: [r25(faixa[0]), r25(faixa[1])],
      curva,
      ultima: pu ? {
        volta: pu.volta,
        g: pu.g,
        kmh: pu.kmh,
        onde: pu.g < faixa[0] ? "faltou" : pu.g > faixa[1] ? "passou" : "ponto",
        ganhoKmh: r110(Math.max(0, kmhTopo - f(pu.g)))
      } : null
    };
  }
  var fmt = (v, casas) => (Math.round(v * 10 ** casas) / 10 ** casas).toFixed(casas).replace(".", ",");
  function vereditoDoTrecho2(t) {
    const ok = t.passagens.filter((p) => p.valida && p.totalS != null);
    if (!ok.length) return "Sem volta válida medida neste trecho.";
    if (t.tendencia.vale && t.tendencia.idealM != null) {
      const f = t.tendencia.faixa;
      return t.tendencia.forma === "mais-tarde" ? "Ainda ganha freando mais tarde: o menor custo está nas pisadas mais tardias (" + fmt(f.deM, 0) + " a " + fmt(f.ateM, 0) + " m)." : t.tendencia.forma === "mais-cedo" ? "Freando mais cedo custou menos: faixa " + fmt(f.deM, 0) + " a " + fmt(f.ateM, 0) + " m." : "Ponto ideal " + fmt(t.tendencia.idealM, 0) + " m da entrada (faixa " + fmt(f.deM, 0) + " a " + fmt(f.ateM, 0) + " m).";
    }
    const m = t.melhor;
    const emp = ok.filter((p) => p.empate).map((p) => "V" + p.volta);
    return (m && m.pisouM != null ? "Menor custo: V" + m.volta + " freando a " + fmt(m.pisouM, 1) + " m da entrada" : "Menor custo: V" + (m ? m.volta : "?")) + (emp.length ? " (empate com " + emp.join(", ") + ")" : "") + ". Observação, não regra: faltam " + t.tendencia.faltam + " voltas.";
  }

  // web/command-box/cerebro/cerebro-tv-equipamentos.js
  var SEM_AMOSTRA_MS = 3e3;
  var ESTADOS = Object.freeze([
    Object.freeze({ id: "ok", texto: "TRANSMITINDO", cor: "bom" }),
    Object.freeze({ id: "parado", texto: "SEM SINAL", cor: "atencao" }),
    Object.freeze({ id: "aguardando", texto: "AGUARDANDO DADO", cor: "fraco" }),
    Object.freeze({ id: "fora", texto: "SEM LEITURA NO SISTEMA", cor: "apagado" })
  ]);
  var CHAVES_AMOSTRA = Object.freeze([
    "rpm",
    "tpsPct",
    "pedalAceleradorPct",
    "pedalFreioPct",
    "pressaoFreioBar",
    "lambda",
    "waterTempC",
    "airTempC",
    "mapBar",
    "batteryV"
  ]);
  var TEXTO_SEM_FUELTECH = "Nenhuma amostra da FuelTech chegou ao canal nesta sessão. A leitura da injeção pelo notebook ainda não está ligada (fila da arquitetura, item 10).";
  var TEXTO_REPLAY_MOTOR = "No replay a TV não ouve o canal do motor: o status vale para o ao vivo.";
  var SEM_LUGAR = "O canal da TV ainda não tem lugar para este dado.";
  var EQUIPAMENTOS = Object.freeze([
    Object.freeze({
      id: "suspensao",
      nome: "Sensor de suspensão",
      curto: "Suspensão",
      grupo: "chassi",
      fonte: "fora",
      onde: "Nas quatro rodas, junto dos amortecedores",
      caminho: null,
      mostrador: "semLeitura",
      desenho: "suspensao",
      mostra: "Curso de cada amortecedor",
      falta: SEM_LUGAR + " Hoje a TV só vê as pancadas pelo acelerômetro do RaceBox (visão Suspensão).",
      onde3d: [[1.22, 0.56, -0.52], [1.22, 0.56, 0.52], [-1.22, 0.56, -0.52], [-1.22, 0.56, 0.52]]
    }),
    Object.freeze({
      id: "ft470",
      nome: "Sensores da FT470",
      curto: "FT470",
      grupo: "motor",
      fonte: "amostra",
      chaves: ["waterTempC", "airTempC", "mapBar", "batteryV"],
      medidas: [["waterTempC", "Água", "°C", 0], ["airTempC", "Ar", "°C", 0], ["mapBar", "MAP", "bar", 2], ["batteryV", "Bateria", "V", 1]],
      mostrador: "barras",
      onde: "Central FuelTech FT470 na cabine; sensores no motor",
      caminho: "FT470 → rede CAN → notebook → canal ao vivo",
      onde3d: [[0.42, 0.62, 0.38]]
    }),
    Object.freeze({
      id: "gps",
      nome: "GPS RaceBox",
      curto: "GPS",
      grupo: "dados",
      fonte: "gps",
      mostrador: "velocidade",
      onde: "RaceBox no arco da gaiola, atrás da cabeça do piloto",
      caminho: "RaceBox → notebook → canal ao vivo",
      onde3d: [[-0.42, 1.31, -0.05]]
    }),
    Object.freeze({
      id: "camera",
      nome: "Câmera",
      curto: "Câmera",
      grupo: "dados",
      fonte: "video",
      mostrador: "video",
      onde: "No alto do para-brisa, do lado do piloto, olhando para a frente",
      caminho: "Câmera → notebook → sala de vídeo → TV",
      onde3d: [[0.21, 1.2, -0.25]]
    }),
    Object.freeze({
      id: "freio",
      nome: "Freio",
      curto: "Freio",
      grupo: "pilotagem",
      fonte: "amostra",
      chaves: ["pressaoFreioBar", "pedalFreioPct"],
      medidas: [["pressaoFreioBar", "Pressão", "bar", 1], ["pedalFreioPct", "Pedal", "%", 0]],
      mostrador: "barras",
      onde: "Sensor de pressão do freio e pedal",
      caminho: "Sensor → FuelTech → rede CAN → notebook",
      onde3d: [[0.98, 0.7, -0.42]]
    }),
    Object.freeze({
      id: "acelerador",
      nome: "Acelerador do motor",
      curto: "Acelerador",
      grupo: "pilotagem",
      fonte: "amostra",
      chaves: ["tpsPct", "pedalAceleradorPct"],
      medidas: [["tpsPct", "Borboleta", "%", 0], ["pedalAceleradorPct", "Pedal", "%", 0]],
      mostrador: "barras",
      onde: "Corpo de borboleta, na admissão do motor",
      caminho: "Sensor da borboleta (TPS) → FuelTech → rede CAN",
      onde3d: [[1.3, 0.7, 0.12]]
    }),
    Object.freeze({
      id: "mistura",
      nome: "Mistura do motor",
      curto: "Mistura",
      grupo: "motor",
      fonte: "amostra",
      chaves: ["lambda"],
      medidas: [["lambda", "Lambda", "", 2]],
      mostrador: "lambda",
      onde: "Sonda banda larga no escapamento",
      caminho: "Sonda → Nano → rede CAN → notebook",
      onde3d: [[1.02, 0.3, 0.18]]
    }),
    Object.freeze({
      id: "pneus",
      nome: "Pressão e temperatura dos pneus",
      curto: "Pneus",
      grupo: "chassi",
      fonte: "fora",
      onde: "Um sensor TPMS dentro de cada roda",
      caminho: "Sensores Tiremagic → receptor → computador do carro",
      mostrador: "semLeitura",
      desenho: "pneus",
      mostra: "Pressão e temperatura de cada pneu",
      falta: SEM_LUGAR + " A leitura do receptor existe em desenvolvimento e falta a prova na bancada.",
      onde3d: [[1.22, 0.29, -0.7], [1.22, 0.29, 0.7], [-1.22, 0.29, -0.7], [-1.22, 0.29, 0.7]]
    }),
    Object.freeze({
      id: "tanque",
      nome: "Tanque de combustível",
      curto: "Tanque",
      grupo: "chassi",
      fonte: "fora",
      onde: "Atrás, no assoalho do porta-malas",
      caminho: null,
      mostrador: "semLeitura",
      desenho: "tanque",
      mostra: "Nível do combustível",
      falta: SEM_LUGAR,
      onde3d: [[-1.38, 0.42, 0]]
    }),
    Object.freeze({
      id: "nano",
      nome: "Nano da FuelTech",
      curto: "Nano",
      grupo: "motor",
      fonte: "amostra",
      chaves: ["lambda"],
      medidas: [["lambda", "Lambda", "", 2]],
      mostrador: "lambda",
      onde: "Módulo WB-O2 Nano, ao lado da central",
      caminho: "Nano → rede CAN → FT470 e notebook",
      onde3d: [[0.56, 0.48, 0.46]]
    }),
    Object.freeze({
      id: "rpm",
      nome: "RPM",
      curto: "RPM",
      grupo: "motor",
      fonte: "amostra",
      chaves: ["rpm"],
      medidas: [["rpm", "Rotação", "rpm", 0]],
      mostrador: "tacometro",
      onde: "Sensor de rotação no motor",
      caminho: "Sensor de rotação → FuelTech → rede CAN",
      onde3d: [[1.52, 0.42, -0.18]]
    }),
    Object.freeze({
      id: "volante",
      nome: "Posição do volante",
      curto: "Volante",
      grupo: "pilotagem",
      fonte: "fora",
      onde: "Régua linear na caixa de direção",
      caminho: "Régua KTC → entrada da FT470 → rede CAN",
      mostrador: "semLeitura",
      desenho: "volante",
      mostra: "Ângulo do volante",
      falta: SEM_LUGAR,
      onde3d: [[1.06, 0.42, 0.26]]
    }),
    Object.freeze({
      id: "cambio",
      nome: "Posição do câmbio",
      curto: "Câmbio",
      grupo: "pilotagem",
      fonte: "fora",
      onde: "Alavanca do câmbio, no meio da cabine",
      caminho: null,
      mostrador: "semLeitura",
      desenho: "cambio",
      mostra: "Marcha engatada",
      falta: SEM_LUGAR + " Hoje a TV só estima as trocas pelo GPS (visão Motor).",
      onde3d: [[0.18, 0.56, 0]]
    }),
    Object.freeze({
      id: "acelerometro",
      nome: "Acelerômetro do RaceBox",
      curto: "Acelerômetro",
      grupo: "dados",
      fonte: "g",
      mostrador: "forcaG",
      onde: "Dentro do RaceBox, no arco da gaiola",
      caminho: "RaceBox → notebook (força G) → canal ao vivo",
      onde3d: [[-0.42, 1.31, 0.05]]
    }),
    Object.freeze({
      id: "notebook",
      nome: "Notebook do cockpit",
      curto: "Notebook",
      grupo: "dados",
      fonte: "notebook",
      mostrador: "fontes",
      onde: 'Notebook Windows do cockpit, com a tela de 10,5" do piloto no painel',
      caminho: "RaceBox, rede CAN e câmera → notebook → canal ao vivo e sala de vídeo",
      onde3d: [[0.465, 0.93, -0.22]]
    })
  ]);
  var num8 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  var r111 = (v) => Math.round(v * 10) / 10;
  function criarLeitorEquipamentos() {
    let n = 0;
    const chaves = {};
    const zerar = () => {
      n = 0;
      for (const k of CHAVES_AMOSTRA) chaves[k] = { n: 0, valor: null, t: null };
    };
    zerar();
    return {
      /** s = payload do evento 'sample'; agoraMs = relógio da tela (o mesmo que vai no pacote). */
      amostra(s, agoraMs) {
        if (!s || typeof s !== "object") return false;
        let teve = false;
        for (const k of CHAVES_AMOSTRA) {
          const v = num8(s[k]);
          if (v != null) {
            const c = chaves[k];
            c.n++;
            c.valor = v;
            c.t = num8(agoraMs);
            teve = true;
          }
        }
        if (teve) n++;
        return teve;
      },
      estado() {
        return { n, chaves: JSON.parse(JSON.stringify(chaves)) };
      },
      reiniciar: zerar
    };
  }
  function estadoDasChaves(eq, amostras, agoraMs, replay) {
    const ch = amostras && amostras.chaves || {};
    let ultimaT = null, nTotal = 0;
    for (const k of eq.chaves) {
      const c = ch[k];
      if (c && c.n > 0) {
        nTotal += c.n;
        if (c.t != null && (ultimaT == null || c.t > ultimaT)) ultimaT = c.t;
      }
    }
    const valores = (eq.medidas || []).map(([k, rot, unidade, casas]) => {
      const c = ch[k];
      return { chave: k, rot, unidade, casas, valor: c && c.n > 0 ? c.valor : null };
    });
    if (!nTotal) {
      return { estado: "aguardando", valores, haS: null, detalhe: replay ? TEXTO_REPLAY_MOTOR : TEXTO_SEM_FUELTECH };
    }
    const idade = ultimaT != null && num8(agoraMs) != null ? agoraMs - ultimaT : null;
    if (idade != null && idade <= SEM_AMOSTRA_MS) return { estado: "ok", valores, haS: r111(Math.max(0, idade) / 1e3), detalhe: null };
    return { estado: "parado", valores, haS: idade != null ? r111(idade / 1e3) : null, detalhe: "Mandou " + nTotal + " leitura" + (nTotal === 1 ? "" : "s") + " nesta sessão e parou." };
  }
  function estadoGps(snap, agoraMs, replay) {
    const a = snap && snap.agora;
    const valores = [
      { chave: "kmh", rot: "Velocidade", unidade: "km/h", casas: 0, valor: a ? num8(a.kmh) : null },
      { chave: "kmSessao", rot: "Na sessão", unidade: "km", casas: 1, valor: snap ? num8(snap.kmSessao) : null }
    ];
    if (!a) return { estado: "aguardando", valores, haS: null, detalhe: "Nenhum ponto do GPS chegou nesta sessão." };
    if (snap.fresco) return { estado: "ok", valores, haS: null, detalhe: null, tPonto: num8(a.t) };
    const haS = !replay && num8(agoraMs) != null && num8(a.t) != null ? r111(Math.max(0, agoraMs - a.t) / 1e3) : null;
    return { estado: "parado", valores, haS, detalhe: "O último ponto do GPS ficou para trás." };
  }
  function estadoG(snap, agoraMs, replay) {
    const a = snap && snap.agora;
    const temG = !!a && num8(a.gLong) != null && num8(a.gLat) != null;
    const valores = [
      { chave: "gLong", rot: "Frente/trás", unidade: "G", casas: 2, valor: temG ? a.gLong : null },
      { chave: "gLat", rot: "Lateral", unidade: "G", casas: 2, valor: temG ? a.gLat : null },
      { chave: "gVert", rot: "Vertical", unidade: "G", casas: 2, valor: a ? num8(a.gVert) : null }
    ];
    if (!a) return { estado: "aguardando", valores, haS: null, detalhe: "Nenhum ponto do RaceBox chegou nesta sessão.", zeroOk: null };
    if (!temG) return { estado: "aguardando", valores, haS: null, detalhe: "Os pontos do GPS chegam sem a força G.", zeroOk: null };
    const zeroOk = a.zeroOk === true;
    const nota = zeroOk ? null : "Zero da força G ainda não tirado no box.";
    if (snap.fresco) return { estado: "ok", valores, haS: null, detalhe: nota, zeroOk, tPonto: num8(a.t) };
    const haS = !replay && num8(agoraMs) != null && num8(a.t) != null ? r111(Math.max(0, agoraMs - a.t) / 1e3) : null;
    return { estado: "parado", valores, haS, detalhe: "A força G parou junto com o GPS.", zeroOk };
  }
  function estadoNotebook(snap, amostras, agoraMs, replay) {
    const a = snap && snap.agora;
    const agora = num8(agoraMs);
    const nAm = !replay && amostras ? num8(amostras.n) || 0 : 0;
    let tAm = null;
    if (nAm > 0) {
      const ch = amostras.chaves || {};
      for (const k of CHAVES_AMOSTRA) {
        const c = ch[k];
        if (c && c.n > 0 && num8(c.t) != null && (tAm == null || c.t > tAm)) tAm = c.t;
      }
    }
    const gpsOk = !!a && !!snap.fresco;
    const amOk = nAm > 0 && tAm != null && agora != null && agora - tAm <= SEM_AMOSTRA_MS;
    const juntar = (ns) => ns.length > 1 ? ns.slice(0, -1).join(", ") + " e " + ns[ns.length - 1] : ns[0];
    const idadeGps = a && !replay && agora != null && num8(a.t) != null ? r111(Math.max(0, agora - a.t) / 1e3) : null;
    const idadeAm = tAm != null && agora != null ? r111(Math.max(0, agora - tAm) / 1e3) : null;
    const fonte = (nome, ok, chegou, haS2, semNada) => ({
      nome,
      estado: ok ? "ok" : chegou ? "parado" : "aguardando",
      texto: ok ? "chegando agora" : chegou ? "parou" + (haS2 != null ? " há " + tempoCurto(haS2) : "") : semNada
    });
    const fontes = [
      fonte("RaceBox (GPS e força G)", gpsOk, !!a, idadeGps, replay ? "nada nesta gravação" : "nada nesta sessão"),
      fonte("FuelTech (motor)", amOk, nAm > 0, idadeAm, replay ? "a TV não ouve no replay" : "nada nesta sessão")
    ];
    if (gpsOk || amOk) {
      return { estado: "ok", valores: [], haS: null, fontes, detalhe: "Chegando agora: " + juntar([gpsOk && "ponto do RaceBox", amOk && "amostra da FuelTech"].filter(Boolean)) + "." };
    }
    if (!a && nAm === 0) {
      return { estado: "aguardando", valores: [], haS: null, fontes, detalhe: replay ? "Nenhum ponto do notebook nesta gravação." : "Nada chegou do notebook nesta sessão: nem ponto do RaceBox, nem amostra da FuelTech." };
    }
    const idades = [];
    if (a && !replay && agora != null && num8(a.t) != null) idades.push(agora - a.t);
    if (tAm != null && agora != null) idades.push(agora - tAm);
    const haS = idades.length ? r111(Math.max(0, Math.min(...idades)) / 1e3) : null;
    return { estado: "parado", valores: [], haS, fontes, detalhe: "Mandou " + juntar([a && "ponto do RaceBox", nAm > 0 && "amostra da FuelTech"].filter(Boolean)) + " nesta sessão e parou." };
  }
  function estadoVideo(video, replay) {
    const c = video && video.codigo;
    if (c === "ao-vivo") return { estado: "ok", valores: [], haS: null, detalhe: null };
    if (c === "gravado") return { estado: "ok", valores: [], haS: null, detalhe: "Vídeo gravado tocando no replay." };
    if (c === "sem-video") return { estado: "parado", valores: [], haS: null, detalhe: video.texto ? cap(video.texto) + "." : "A imagem parou." };
    if (c === "sem-gravado") return { estado: "aguardando", valores: [], haS: null, detalhe: "Esta gravação não tem vídeo." };
    if (c === "aguardando" || c === "conectando" || c === "sem-ponte") {
      return { estado: "aguardando", valores: [], haS: null, detalhe: video.texto ? cap(video.texto) + "." : "Aguardando a câmera do carro." };
    }
    return { estado: "aguardando", valores: [], haS: null, detalhe: replay ? "Sem vídeo neste replay." : "O vídeo ainda não ligou nesta tela." };
  }
  function cap(t) {
    const s = String(t).toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  var ESCALAS = Object.freeze({
    gRaio: 1.5,
    kmh: Object.freeze([0, 200]),
    rpm: Object.freeze([0, 8e3]),
    waterTempC: Object.freeze([0, 120]),
    airTempC: Object.freeze([0, 80]),
    mapBar: Object.freeze([0, 2.5]),
    batteryV: Object.freeze([10, 15]),
    pressaoFreioBar: Object.freeze([0, 100]),
    pedalFreioPct: Object.freeze([0, 100]),
    tpsPct: Object.freeze([0, 100]),
    pedalAceleradorPct: Object.freeze([0, 100]),
    lambda: Object.freeze([0.7, 1.3]),
    // 22/11 aba VISION (cerebro-tv-visoes.js): os canais da FuelTech que só a Vision desenha — também tamanho do desenho, não limite
    ignicaoAvancoDeg: Object.freeze([-10, 50]),
    injecaoDutyAPct: Object.freeze([0, 100]),
    oilTempC: Object.freeze([0, 150]),
    oilPressBar: Object.freeze([0, 10]),
    fuelPressBar: Object.freeze([0, 8])
  });
  var G_FRASE_MIN = 0.1;
  var TIPOS_MOSTRADOR = Object.freeze(["forcaG", "velocidade", "tacometro", "barras", "lambda", "video", "fontes", "semLeitura"]);
  function nbr(v, casas = 0) {
    if (num8(v) == null) return "—";
    const f = Math.pow(10, casas), a = Math.round(v * f) / f;
    const [i, d] = Math.abs(a).toFixed(casas).split(".");
    return (a < 0 ? "−" : "") + i.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (d ? "," + d : "");
  }
  var r310 = (v) => Math.round(v * 1e3) / 1e3;
  var maiusc1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  var fracDe2 = (v, e) => num8(v) == null ? null : r310(Math.max(0, Math.min(1, (v - e[0]) / (e[1] - e[0]))));
  var valorDe = (r, k) => {
    const x = r.valores.find((q) => q.chave === k);
    return x ? x.valor : null;
  };
  var FRASE_BARRAS = {
    ft470(r) {
      const nomes = { waterTempC: "água do motor", airTempC: "ar da admissão", mapBar: "pressão no coletor", batteryV: "bateria" };
      const ps = r.valores.filter((x) => x.valor != null).map((x) => nomes[x.chave] + " " + nbr(x.valor, x.casas) + " " + x.unidade);
      return ps.length ? maiusc1(ps.join(" · ")) + "." : null;
    },
    freio(r) {
      const pedal = valorDe(r, "pedalFreioPct"), bar = valorDe(r, "pressaoFreioBar");
      if (pedal == null && bar == null) return null;
      const linha = bar != null ? nbr(bar, 1) + " bar na linha do freio" : null;
      if (pedal != null) {
        if (Math.round(pedal) === 0) return "Pé fora do freio" + (linha ? " (" + linha + ")" : "") + ".";
        return "Freando com o pedal a " + nbr(pedal) + "%" + (linha ? ", " + linha : "") + ".";
      }
      return Math.round(bar * 10) === 0 ? "Sem pressão na linha do freio." : "Freando com " + linha + ".";
    },
    acelerador(r) {
      const pedal = valorDe(r, "pedalAceleradorPct"), tps = valorDe(r, "tpsPct");
      const p = pedal != null ? pedal : tps;
      if (p == null) return null;
      const borb = tps != null ? "borboleta " + nbr(tps) + "% aberta" : null;
      const quem = pedal != null ? "o pedal a " + nbr(pedal) + "%" : "a " + borb;
      if (Math.round(p) === 0) return "Pé fora do acelerador" + (pedal != null && borb ? " (" + borb + ")" : "") + ".";
      if (Math.round(p) >= 100) return "Acelerador no fundo" + (pedal != null && borb ? " (" + borb + ")" : "") + ".";
      return "Acelerando com " + quem + (pedal != null && borb ? ", " + borb : "") + ".";
    }
  };
  function mostradorDe(eq, r, snap) {
    const tipo = eq.mostrador, vivo = r.estado === "ok";
    const dizer = (f, semDado2) => f == null ? semDado2 : r.estado === "parado" ? "Última leitura: " + f.charAt(0).toLowerCase() + f.slice(1) : f;
    const semDado = "Nenhuma leitura chegou ainda.";
    if (tipo === "forcaG") {
      const l = valorDe(r, "gLong"), a = valorDe(r, "gLat");
      if (l == null || a == null) return { tipo, vivo, frase: "Sem força G para mostrar agora.", g: null };
      const ps = [];
      if (l <= -G_FRASE_MIN) ps.push("freando a " + nbr(-l, 2) + " G");
      else if (l >= G_FRASE_MIN) ps.push("acelerando a " + nbr(l, 2) + " G");
      if (a >= G_FRASE_MIN) ps.push("curva à direita a " + nbr(a, 2) + " G");
      else if (a <= -G_FRASE_MIN) ps.push("curva à esquerda a " + nbr(-a, 2) + " G");
      const f = ps.length ? maiusc1(ps.join(" e ")) + "." : "Quase sem força agora: " + nbr(Math.hypot(l, a), 2) + " G no total.";
      const pv = snap && snap.circuloG && snap.circuloG.picosVolta;
      const pm = [];
      if (r.zeroOk && pv) {
        if (num8(pv.freioMax) != null) pm.push("freada " + nbr(-pv.freioMax, 2) + " G");
        if (num8(pv.latMax) != null) pm.push("curva " + nbr(Math.abs(pv.latMax), 2) + " G");
        if (num8(pv.acelMax) != null) pm.push("aceleração " + nbr(pv.acelMax, 2) + " G");
      }
      return { tipo, vivo, frase: dizer(f), g: {
        l: r310(l),
        a: r310(a),
        v: num8(valorDe(r, "gVert")) != null ? r310(valorDe(r, "gVert")) : null,
        total: r310(Math.hypot(l, a)),
        zeroOk: !!r.zeroOk,
        raio: ESCALAS.gRaio,
        picos: pm.length ? "Máximos desta volta: " + pm.join(" · ") : null
      } };
    }
    if (tipo === "velocidade") {
      const kmh = valorDe(r, "kmh"), km = valorDe(r, "kmSessao");
      const parado = vivo && snap && snap.parado;
      let f = null;
      if (kmh != null) {
        f = parado ? "Carro parado" + (num8(parado.s) != null && parado.s >= 1 ? " há " + tempoCurto(parado.s) : "") : "Andando a " + nbr(kmh) + " km/h";
        if (km != null) f += " · " + nbr(km, 1) + " km rodados nesta sessão";
        f += ".";
      }
      return { tipo, vivo, frase: dizer(f, semDado), ponteiro: {
        rot: "Velocidade",
        valor: kmh,
        unidade: "km/h",
        casas: 0,
        min: ESCALAS.kmh[0],
        max: ESCALAS.kmh[1],
        frac: fracDe2(kmh, ESCALAS.kmh),
        passo: 20
      } };
    }
    if (tipo === "tacometro") {
      const rpm = valorDe(r, "rpm");
      const f = rpm == null ? null : Math.round(rpm) === 0 ? "Motor parado (0 rpm)." : "Motor a " + nbr(rpm) + " rpm.";
      return { tipo, vivo, frase: dizer(f, semDado), ponteiro: {
        rot: "Rotação",
        valor: rpm,
        unidade: "rpm",
        casas: 0,
        min: ESCALAS.rpm[0],
        max: ESCALAS.rpm[1],
        frac: fracDe2(rpm, ESCALAS.rpm),
        passo: 1e3
      } };
    }
    if (tipo === "barras") {
      const barras = r.valores.map((x) => {
        const e = ESCALAS[x.chave];
        return { chave: x.chave, rot: x.rot, valor: x.valor, unidade: x.unidade, casas: x.casas, min: e[0], max: e[1], frac: fracDe2(x.valor, e) };
      });
      const fr = FRASE_BARRAS[eq.id];
      return { tipo, vivo, frase: dizer(fr ? fr(r) : null, semDado), barras };
    }
    if (tipo === "lambda") {
      const L = valorDe(r, "lambda");
      const lado = L == null ? null : Math.round(L * 100) === 100 ? "ponto" : L < 1 ? "rica" : "pobre";
      const f = L == null ? null : lado === "ponto" ? "Mistura no ponto ideal (λ " + nbr(L, 2) + ")." : lado === "rica" ? "Mistura rica (λ " + nbr(L, 2) + "): mais combustível que o ponto ideal, λ 1,00." : "Mistura pobre (λ " + nbr(L, 2) + "): menos combustível que o ponto ideal, λ 1,00.";
      return { tipo, vivo, frase: dizer(f, semDado), lambda: {
        valor: L,
        min: ESCALAS.lambda[0],
        max: ESCALAS.lambda[1],
        ideal: 1,
        frac: fracDe2(L, ESCALAS.lambda),
        fracIdeal: fracDe2(1, ESCALAS.lambda),
        lado
      } };
    }
    if (tipo === "video") {
      const f = r.estado === "ok" ? r.detalhe ? r.detalhe : "Imagem da câmera chegando ao vivo." : r.estado === "parado" ? "A imagem parou." : "Sem imagem agora.";
      return { tipo, vivo, frase: f, explica: r.estado === "ok" };
    }
    if (tipo === "fontes") {
      const f = vivo ? "Ligado: os dados do carro estão chegando por ele." : r.estado === "parado" ? "Parou de mandar os dados do carro." : "Não mandou nada ainda.";
      return { tipo, vivo, frase: f, fontes: (r.fontes || []).map((x) => ({ ...x })), explica: true };
    }
    return { tipo: "semLeitura", vivo: false, desenho: eq.desenho || null, frase: (eq.mostra || eq.curto) + ": o sistema ainda não lê." };
  }
  function pacoteEquipamentos({ snap = null, amostras = null, video = null, agoraMs = null, replay = false } = {}) {
    const itens = EQUIPAMENTOS.map((eq) => {
      let r;
      if (eq.fonte === "gps") r = estadoGps(snap, agoraMs, replay);
      else if (eq.fonte === "g") r = estadoG(snap, agoraMs, replay);
      else if (eq.fonte === "video") r = estadoVideo(video, replay);
      else if (eq.fonte === "amostra") r = estadoDasChaves(eq, amostras, agoraMs, replay);
      else if (eq.fonte === "notebook") r = estadoNotebook(snap, amostras, agoraMs, replay);
      else r = { estado: "fora", valores: [], haS: null, detalhe: eq.falta || SEM_LUGAR };
      const est = ESTADOS.find((x) => x.id === r.estado);
      return {
        id: eq.id,
        nome: eq.nome,
        curto: eq.curto,
        grupo: eq.grupo,
        onde: eq.onde,
        caminho: eq.caminho,
        estado: r.estado,
        estadoTexto: est.texto + (r.estado === "parado" && r.haS != null ? " HÁ " + tempoCurto(r.haS) : ""),
        cor: est.cor,
        haS: r.haS,
        valores: r.valores,
        detalhe: r.detalhe,
        mostrador: mostradorDe(eq, r, snap),
        // 22/11: o desenho e a frase do que o dado quer dizer (cartão do equipamento)
        tPonto: r.tPonto != null ? r.tPonto : null,
        // hora do último ponto (só GPS e força G transmitindo): andou = o carro anda no desenho
        onde3d: eq.onde3d.map((p) => p.slice())
      };
    });
    const contagem = {};
    for (const e of ESTADOS) contagem[e.id] = itens.filter((i) => i.estado === e.id).length;
    return { replay: !!replay, total: itens.length, contagem, itens, ordem: ordemAtencao(itens), resumo: resumoDe(itens, contagem, replay) };
  }
  var ORDEM_ATENCAO = Object.freeze(["parado", "ok", "aguardando", "fora"]);
  function ordemAtencao(itens) {
    return ORDEM_ATENCAO.flatMap((e) => itens.filter((i) => i.estado === e).map((i) => i.id));
  }
  function resumoDe(itens, c, replay) {
    const nomes = (est) => itens.filter((i) => i.estado === est).map((i) => i.curto);
    const lista = (ns) => ns.length <= 4 ? ns.length > 1 ? ns.slice(0, -1).join(", ") + " e " + ns[ns.length - 1] : ns[0] : ns.length + " equipamentos";
    const lidos = itens.length - c.fora;
    if (c.parado > 0) {
      const ns = nomes("parado");
      return { nivel: "atencao", texto: "Atenção: " + lista(ns) + (ns.length === 1 ? " parou" : " pararam") + " de transmitir." };
    }
    if (c.ok > 0 && c.ok === lidos) return { nivel: "bom", texto: "Tudo o que o sistema lê está transmitindo (" + c.ok + " de " + lidos + ")." };
    if (c.ok > 0) return { nivel: "bom", texto: c.ok + " de " + lidos + " transmitindo · aguardando: " + lista(nomes("aguardando")) + "." };
    return { nivel: "fraco", texto: replay ? "Nada transmitindo neste trecho da gravação." : "Nada transmitindo agora: nenhum dado do carro chegou nesta sessão." };
  }
  function tempoCurto(s) {
    if (s < 60) return Math.round(s) + " s";
    if (s < 3600) return Math.round(s / 60) + " min";
    return Math.round(s / 3600) + " h";
  }

  // web/command-box/cerebro/motor-faixas.js
  var VERSAO_FAIXAS = "estudo 22/11/2026 · motor 2.2 16V aspirado a álcool · referência, o preparador confirma";
  var SEGURA_RISCO_MS = 2e3;
  var CONDICOES = Object.freeze({
    // sem pé no freio: na freada a central corta o combustível e a sonda lê «pobre» sem perigo (guia 04/11) — e a borboleta ainda está
    // fechando quando o corte começa (22/11, 327 alarmes falsos de lambda na gravação de 31/10 antes desta regra)
    carga: Object.freeze({
      texto: "com carga (borboleta a partir de 60%, sem freio)",
      vale: (v) => num9(v.tpsPct) != null && v.tpsPct >= 60 && !(num9(v.pedalFreioPct) != null && v.pedalFreioPct >= 5)
    }),
    girando: Object.freeze({ texto: "motor acima de 2.500 rpm", vale: (v) => num9(v.rpm) != null && v.rpm >= 2500 }),
    ligado: Object.freeze({ texto: "motor ligado (acima de 1.200 rpm)", vale: (v) => num9(v.rpm) != null && v.rpm >= 1200 }),
    giroAlto: Object.freeze({ texto: "motor acima de 4.000 rpm", vale: (v) => num9(v.rpm) != null && v.rpm >= 4e3 })
  });
  var F = (de, ate) => Object.freeze([de, ate]);
  var FAIXAS_MOTOR = Object.freeze({
    rpm: Object.freeze({
      otima: F(4500, 6800),
      atencao: Object.freeze([F(6800, 7200)]),
      risco: Object.freeze([F(7200, null)]),
      limite: Object.freeze({ valor: 7200, lado: "superior" }),
      quando: null
    }),
    tpsPct: Object.freeze({ papel: "carga do motor · entra nos conjuntos" }),
    mapBar: Object.freeze({ papel: "carga do motor · entra nos conjuntos" }),
    lambda: Object.freeze({
      otima: F(0.82, 0.88),
      atencao: Object.freeze([F(0.88, 0.92), F(null, 0.78)]),
      risco: Object.freeze([F(0.92, null)]),
      limite: Object.freeze({ valor: 0.92, lado: "superior" }),
      quando: "carga"
    }),
    ignicaoAvancoDeg: Object.freeze({
      otima: F(24, 34),
      atencao: Object.freeze([F(34, 38)]),
      risco: Object.freeze([F(38, null)]),
      limite: Object.freeze({ valor: 38, lado: "superior" }),
      quando: "carga"
    }),
    injecaoDutyAPct: Object.freeze({
      otima: F(null, 80),
      atencao: Object.freeze([F(80, 85)]),
      risco: Object.freeze([F(85, null)]),
      limite: Object.freeze({ valor: 85, lado: "superior" }),
      quando: null
    }),
    waterTempC: Object.freeze({
      otima: F(80, 96),
      atencao: Object.freeze([F(96, 102)]),
      risco: Object.freeze([F(102, null)]),
      limite: Object.freeze({ valor: 102, lado: "superior" }),
      quando: null
    }),
    airTempC: Object.freeze({
      otima: F(null, 40),
      atencao: Object.freeze([F(40, 50)]),
      risco: Object.freeze([F(50, null)]),
      limite: Object.freeze({ valor: 50, lado: "superior" }),
      quando: null
    }),
    oilTempC: Object.freeze({
      otima: F(90, 115),
      atencao: Object.freeze([F(115, 125)]),
      risco: Object.freeze([F(125, null)]),
      limite: Object.freeze({ valor: 125, lado: "superior" }),
      quando: null
    }),
    oilPressBar: Object.freeze({
      otima: F(3.5, 6.5),
      atencao: Object.freeze([F(1.5, 2.5)]),
      risco: Object.freeze([F(null, 1.5)]),
      limite: Object.freeze({ valor: 1.5, lado: "inferior" }),
      quando: "girando"
    }),
    fuelPressBar: Object.freeze({
      otima: F(3.2, 4),
      atencao: Object.freeze([F(2.8, 3.2)]),
      risco: Object.freeze([F(null, 2.8)]),
      limite: Object.freeze({ valor: 2.8, lado: "inferior" }),
      quando: "ligado"
    }),
    batteryV: Object.freeze({
      otima: F(13.2, 14.6),
      atencao: Object.freeze([F(12.5, 13.2)]),
      risco: Object.freeze([F(null, 12.5), F(15.2, null)]),
      limite: Object.freeze({ valor: 12.5, lado: "inferior" }),
      quando: "ligado"
    })
  });
  var num9 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  var dentro = (v, f) => (f[0] == null || v >= f[0]) && (f[1] == null || v < f[1]);
  function condicaoVale(chave, valores) {
    const fx = FAIXAS_MOTOR[chave];
    if (!fx || !fx.quando) return true;
    return CONDICOES[fx.quando].vale(valores || {});
  }
  function estadoDoCanal(chave, v, valores) {
    const fx = FAIXAS_MOTOR[chave];
    if (num9(v) == null || !fx || !fx.otima) return null;
    if (!condicaoVale(chave, valores)) return "fora";
    if (fx.risco.some((f) => dentro(v, f))) return "risco";
    if (fx.atencao.some((f) => dentro(v, f))) return "atencao";
    if (dentro(v, fx.otima)) return "otima";
    return "normal";
  }
  var pesado = (chave, v, valores) => {
    const e = estadoDoCanal(chave, v, valores);
    return e === "atencao" || e === "risco";
  };
  var CONJUNTOS_RISCO = Object.freeze([
    Object.freeze({
      id: "detonacao",
      nome: "Risco de detonação",
      quando: "carga",
      minimo: 2,
      membros: Object.freeze(["lambda", "ignicaoAvancoDeg", "airTempC", "waterTempC", "tpsPct", "mapBar"]),
      sinais: Object.freeze([
        { chave: "lambda", texto: "mistura pobre com carga", ativo: (v) => num9(v.lambda) != null && v.lambda >= FAIXAS_MOTOR.lambda.otima[1] },
        { chave: "ignicaoAvancoDeg", texto: "avanço alto", ativo: (v) => pesado("ignicaoAvancoDeg", v.ignicaoAvancoDeg, v) },
        { chave: "airTempC", texto: "ar admitido quente", ativo: (v) => pesado("airTempC", v.airTempC, v) },
        { chave: "waterTempC", texto: "água quente", ativo: (v) => pesado("waterTempC", v.waterTempC, v) }
      ])
    }),
    Object.freeze({
      id: "lubrificacao",
      nome: "Risco de lubrificação",
      quando: "giroAlto",
      minimo: 2,
      obrigatorio: "oilPressBar",
      membros: Object.freeze(["oilPressBar", "oilTempC", "rpm"]),
      sinais: Object.freeze([
        {
          chave: "oilPressBar",
          texto: "pressão do óleo baixa para o giro",
          ativo: (v) => num9(v.oilPressBar) != null && num9(v.rpm) != null && v.oilPressBar < v.rpm / 1e3 * PRESSAO_OLEO_POR_MIL_RPM
        },
        { chave: "oilTempC", texto: "óleo quente", ativo: (v) => pesado("oilTempC", v.oilTempC, v) },
        { chave: "rpm", texto: "curva forte (óleo corre no cárter)", ativo: (v) => num9(v.accelYg) != null && Math.abs(v.accelYg) >= CURVA_FORTE_G },
        { chave: "waterTempC", texto: "água quente", ativo: (v) => pesado("waterTempC", v.waterTempC, v) }
      ])
    }),
    Object.freeze({
      id: "superaquecimento",
      nome: "Risco de superaquecimento",
      quando: "ligado",
      minimo: 2,
      membros: Object.freeze(["waterTempC", "oilTempC", "airTempC"]),
      sinais: Object.freeze([
        { chave: "waterTempC", texto: "água quente", ativo: (v) => pesado("waterTempC", v.waterTempC, v) },
        { chave: "oilTempC", texto: "óleo quente", ativo: (v) => pesado("oilTempC", v.oilTempC, v) },
        { chave: "airTempC", texto: "ar admitido quente", ativo: (v) => pesado("airTempC", v.airTempC, v) }
      ])
    }),
    Object.freeze({
      id: "alimentacao",
      nome: "Risco de faltar combustível",
      quando: "carga",
      minimo: 2,
      membros: Object.freeze(["fuelPressBar", "lambda", "injecaoDutyAPct"]),
      sinais: Object.freeze([
        { chave: "fuelPressBar", texto: "pressão do combustível caindo", ativo: (v) => pesado("fuelPressBar", v.fuelPressBar, v) },
        { chave: "lambda", texto: "mistura pobre com carga", ativo: (v) => num9(v.lambda) != null && v.lambda >= FAIXAS_MOTOR.lambda.otima[1] },
        { chave: "injecaoDutyAPct", texto: "bico perto do limite", ativo: (v) => pesado("injecaoDutyAPct", v.injecaoDutyAPct, v) }
      ])
    }),
    Object.freeze({
      id: "eletrica",
      nome: "Risco elétrico",
      quando: "ligado",
      minimo: 2,
      membros: Object.freeze(["batteryV", "lambda"]),
      sinais: Object.freeze([
        { chave: "batteryV", texto: "bateria baixa", ativo: (v) => pesado("batteryV", v.batteryV, v) },
        { chave: "lambda", texto: "mistura fora do alvo com carga", ativo: (v) => CONDICOES.carga.vale(v) && pesado("lambda", v.lambda, v) }
      ])
    })
  ]);
  var PRESSAO_OLEO_POR_MIL_RPM = 0.6;
  var CURVA_FORTE_G = 0.9;
  function conjuntosAtivos(valores) {
    const v = valores || {};
    const out = [];
    for (const c of CONJUNTOS_RISCO) {
      if (c.quando && !CONDICOES[c.quando].vale(v)) continue;
      const acesos = c.sinais.filter((s) => s.ativo(v));
      if (acesos.length < c.minimo) continue;
      if (c.obrigatorio && !acesos.some((s) => s.chave === c.obrigatorio)) continue;
      out.push({ id: c.id, nome: c.nome, sinais: acesos.map((s) => ({ chave: s.chave, texto: s.texto })), membros: c.membros.slice() });
    }
    return out;
  }
  function passouDoLimite(chave, v) {
    const fx = FAIXAS_MOTOR[chave];
    if (!fx || !fx.limite || num9(v) == null) return false;
    return fx.limite.lado === "superior" ? v >= fx.limite.valor : v <= fx.limite.valor;
  }
  function criarVigiaMotor({ seguraMs = SEGURA_RISCO_MS } = {}) {
    let extremos = {}, toques = {}, riscoAte = {}, conjAte = {}, ultimo = null;
    return {
      avaliar(valores, agoraMs) {
        const t = num9(agoraMs);
        if (!valores || t == null) return;
        ultimo = { valores: { ...valores }, t };
        for (const [chave, fx] of Object.entries(FAIXAS_MOTOR)) {
          const v = num9(valores[chave]);
          if (v == null || !fx.limite) continue;
          if (!condicaoVale(chave, valores)) {
            if (toques[chave]) toques[chave].fora = true;
            continue;
          }
          const e = extremos[chave];
          const pior = fx.limite.lado === "superior" ? e == null || v > e.valor : e == null || v < e.valor;
          if (pior) extremos[chave] = { valor: v, t };
          const tq = toques[chave] || (toques[chave] = { n: 0, alem: false, ultimoT: null, fora: false });
          const alem = passouDoLimite(chave, v);
          if (alem && (!tq.alem || tq.fora)) {
            tq.n++;
            tq.ultimoT = t;
          }
          if (alem) tq.ultimoT = t;
          tq.alem = alem;
          tq.fora = false;
          if (estadoDoCanal(chave, v, valores) === "risco") riscoAte[chave] = t + seguraMs;
        }
        for (const c of conjuntosAtivos(valores)) {
          const antes = conjAte[c.id];
          conjAte[c.id] = { ate: t + seguraMs, desde: antes && antes.ate >= t ? antes.desde : t, conj: c };
        }
      },
      /** Estado cru: os prazos («ate») do risco de cada canal e de cada conjunto — quem compara com o relógio é o pacote da tela. */
      estado() {
        const conjuntos = Object.values(conjAte).map((c) => ({ ...c.conj, desde: c.desde, ate: c.ate })).sort((a, b) => CONJUNTOS_RISCO.findIndex((x) => x.id === a.id) - CONJUNTOS_RISCO.findIndex((x) => x.id === b.id));
        return {
          valores: ultimo ? { ...ultimo.valores } : {},
          extremos: JSON.parse(JSON.stringify(extremos)),
          toques: Object.fromEntries(Object.entries(toques).map(([k, q]) => [k, { n: q.n, ultimoT: q.ultimoT }])),
          riscoAte: { ...riscoAte },
          conjuntos
        };
      },
      reiniciar() {
        extremos = {};
        toques = {};
        riscoAte = {};
        conjAte = {};
        ultimo = null;
      }
    };
  }

  // web/command-box/cerebro/cambio-reducoes.js
  var ENVELOPE_REDUCAO = Object.freeze({ verdeDesde: 0.85, vermelhoAcimaDe: 1 });
  var LIMITE_RPM = FAIXAS_MOTOR.rpm.limite.valor;
  var JANELA_PICO_MS = 800;
  var TPS_RETOMADA = 30;
  var QUEDA_RETOMADA = 0.03;
  var KMH_MIN_REDUCAO = 20;
  var SUBIDA_JANELA_MS = 600;
  var MAX_GUARDADAS = 400;
  var ESCALA_ENVELOPE = Object.freeze([0.5, 1.25]);
  var num10 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  var r112 = (v) => Math.round(v * 10) / 10;
  function envelopeRpm(limite = LIMITE_RPM) {
    return { limite, verdeDesde: Math.round(limite * ENVELOPE_REDUCAO.verdeDesde), vermelhoAcimaDe: Math.round(limite * ENVELOPE_REDUCAO.vermelhoAcimaDe) };
  }
  function corDaReducao(picoRpm, limite = LIMITE_RPM) {
    const p = num10(picoRpm), L = num10(limite);
    if (p == null || L == null || L <= 0) return null;
    const f = p / L;
    if (f > ENVELOPE_REDUCAO.vermelhoAcimaDe) return "vermelho";
    if (f >= ENVELOPE_REDUCAO.verdeDesde) return "verde";
    return "amarelo";
  }
  function pctNaTela(picoRpm, limite = LIMITE_RPM) {
    const cor = corDaReducao(picoRpm, limite);
    if (!cor) return null;
    const r = Math.round(100 * picoRpm / limite);
    const v = Math.round(100 * ENVELOPE_REDUCAO.verdeDesde), a = Math.round(100 * ENVELOPE_REDUCAO.vermelhoAcimaDe);
    return cor === "amarelo" ? Math.min(v - 1, r) : cor === "verde" ? Math.max(v, Math.min(a, r)) : Math.max(a + 1, r);
  }
  function gravidadeDaReducao(r, limite = LIMITE_RPM) {
    const cor = r ? corDaReducao(r.pico, limite) : null;
    if (!cor) return null;
    const f = r.pico / limite;
    return cor === "vermelho" ? 2 + f : cor === "amarelo" ? 1 + (1 - f) : 1 - f;
  }
  function piorReducao(lista, limite = LIMITE_RPM) {
    let pior = null, gp = -Infinity;
    for (const r of lista || []) {
      const g = gravidadeDaReducao(r, limite);
      if (g != null && g > gp) {
        pior = r;
        gp = g;
      }
    }
    return pior;
  }
  function curvaDaReducao(r, lista) {
    if (!r || r.volta == null || !Number.isInteger(r.trechoI) || !Array.isArray(lista) || !lista.length) return null;
    const n = lista.length;
    for (let k = 0; k < n; k++) {
      const i = (r.trechoI - 1 + k) % n + 1;
      if (lista[i - 1] && lista[i - 1].tipo === "curva") return { volta: r.trechoI - 1 + k >= n ? r.volta + 1 : r.volta, i };
    }
    return null;
  }
  function contextoDoSnap(snap) {
    const vazio = { volta: null, trechoI: null, trecho: null, tipo: null, kmh: null };
    if (!snap || typeof snap !== "object") return vazio;
    const va = snap.voltaAtual, lista = snap.trechos && Array.isArray(snap.trechos.lista) ? snap.trechos.lista : [];
    const i = va && Number.isInteger(va.trechoAtual) ? va.trechoAtual : null;
    const tr = i != null && i >= 1 && i <= lista.length ? lista[i - 1] : null;
    return {
      volta: va && Number.isInteger(va.n) ? va.n : null,
      trechoI: tr ? i : null,
      trecho: tr ? tr.nome || null : null,
      tipo: tr ? tr.tipo || null : null,
      kmh: snap.fresco && snap.agora && num10(snap.agora.kmh) != null ? snap.agora.kmh : null
    };
  }
  function criarLeitorCambio({ limite = LIMITE_RPM } = {}) {
    let n, nRpm, nMarcha, ultimaT, fonte, marcha, marchaAgora, rpmAgora, hist, aberta, reducoes, subidas, curvas, tempos, seq;
    function zerar() {
      n = 0;
      nRpm = 0;
      nMarcha = 0;
      ultimaT = null;
      fonte = null;
      marcha = null;
      marchaAgora = null;
      rpmAgora = null;
      hist = [];
      aberta = null;
      reducoes = [];
      subidas = [];
      curvas = /* @__PURE__ */ new Map();
      tempos = [];
      seq = 0;
    }
    zerar();
    function fechar() {
      if (!aberta) return;
      const r = aberta;
      aberta = null;
      const cor = corDaReducao(r.pico, limite);
      reducoes.push({
        seq: r.seq,
        t: r.t,
        de: r.de,
        para: r.para,
        kmh: r.kmh == null ? null : r112(r.kmh),
        pico: r.pico,
        leituras: r.leituras,
        pct: r.pico == null ? null : Math.round(1e3 * r.pico / limite) / 1e3,
        cor,
        volta: r.volta,
        trechoI: r.trechoI,
        trecho: r.trecho,
        tipo: r.tipo
      });
      if (reducoes.length > MAX_GUARDADAS) reducoes.shift();
    }
    return {
      amostra(s, agoraMs, snap) {
        if (!s || typeof s !== "object") return false;
        const t = num10(agoraMs);
        if (t == null) return false;
        const rpm = num10(s.rpm), gl = num10(s.marcha), g = gl == null ? null : Math.round(gl);
        if (rpm == null && g == null) return false;
        n++;
        ultimaT = t;
        fonte = typeof s.source === "string" ? s.source : null;
        tempos.push(t);
        while (tempos.length > 2 && t - tempos[0] > 5e3) tempos.shift();
        if (rpm != null) {
          nRpm++;
          rpmAgora = rpm;
        }
        if (g != null) {
          marchaAgora = g;
          if (g >= 1) nMarcha++;
        }
        const ctx = contextoDoSnap(snap);
        const kmh = ctx.kmh != null ? ctx.kmh : num10(s.speedKmh);
        const tps = num10(s.tpsPct);
        if (aberta) {
          const venceu = t - aberta.tMarcha > JANELA_PICO_MS;
          const embreagem = g != null && g < 1;
          const outra = g != null && g >= 1 && g !== aberta.para;
          const acelerou = tps != null && tps >= TPS_RETOMADA;
          const subiuDeNovo = rpm != null && aberta.pico != null && aberta.minDepois != null && aberta.minDepois < aberta.pico * (1 - QUEDA_RETOMADA) && rpm > aberta.minDepois * 1.01;
          if (venceu || embreagem || outra || acelerou || subiuDeNovo) fechar();
          else if (rpm != null) {
            aberta.leituras++;
            if (aberta.pico == null || rpm > aberta.pico) {
              aberta.pico = rpm;
              aberta.minDepois = null;
            } else aberta.minDepois = aberta.minDepois == null ? rpm : Math.min(aberta.minDepois, rpm);
          }
        }
        if (g != null && g >= 1) {
          if (marcha != null && g < marcha) {
            if (aberta) fechar();
            if (kmh == null || kmh >= KMH_MIN_REDUCAO) {
              aberta = {
                seq: ++seq,
                t,
                tMarcha: t,
                de: marcha,
                para: g,
                pico: rpm,
                minDepois: null,
                leituras: rpm != null ? 1 : 0,
                kmh,
                volta: ctx.volta,
                trechoI: ctx.trechoI,
                trecho: ctx.trecho,
                tipo: ctx.tipo
              };
            }
          } else if (marcha != null && g > marcha) {
            let rpmTroca = null;
            for (let k = hist.length - 1; k >= 0; k--) {
              const h = hist[k];
              if (t - h.t > SUBIDA_JANELA_MS) break;
              if (h.g === marcha && h.rpm != null) {
                rpmTroca = h.rpm;
                break;
              }
            }
            subidas.push({ t, de: marcha, para: g, rpm: rpmTroca, volta: ctx.volta, kmh: kmh == null ? null : r112(kmh) });
            if (subidas.length > MAX_GUARDADAS) subidas.shift();
          }
          marcha = g;
        }
        if (ctx.tipo === "curva" && ctx.volta != null && kmh != null && g != null && g >= 1) {
          const k = ctx.volta + "|" + ctx.trechoI, c = curvas.get(k);
          if (!c || kmh < c.kmh) curvas.set(k, { volta: ctx.volta, i: ctx.trechoI, nome: ctx.trecho, kmh: r112(kmh), marcha: g, rpm });
          if (curvas.size > 200) {
            const corte = ctx.volta - 12;
            for (const [kk, v] of curvas) if (v.volta < corte) curvas.delete(kk);
          }
        }
        hist.push({ t, rpm, g });
        while (hist.length && t - hist[0].t > 1e3) hist.shift();
        return true;
      },
      /** Tudo o que o leitor sabe (cópia). Fecha antes a janela que já venceu pelo relógio (a transmissão pode ter parado nela). */
      estado(agoraMs) {
        const t = num10(agoraMs);
        if (aberta && t != null && t - aberta.tMarcha > JANELA_PICO_MS) fechar();
        const dt = tempos.length >= 2 ? (tempos[tempos.length - 1] - tempos[0]) / 1e3 : 0;
        return {
          n,
          nRpm,
          nMarcha,
          ultimaT,
          fonte,
          limite,
          marcha,
          marchaAgora,
          rpmAgora,
          cadenciaHz: dt > 0 ? r112((tempos.length - 1) / dt) : null,
          medindo: aberta ? { de: aberta.de, para: aberta.para, pico: aberta.pico, desde: aberta.tMarcha } : null,
          reducoes: reducoes.map((r) => ({ ...r })),
          subidas: subidas.map((x) => ({ ...x })),
          curvas: [...curvas.values()].map((c) => ({ ...c }))
        };
      },
      reiniciar() {
        zerar();
      }
    };
  }

  // web/command-box/cerebro/cerebro-tv-visoes.js
  var VISOES = Object.freeze([
    Object.freeze({ id: "geral", nome: "Visão geral", tecla: "1" }),
    Object.freeze({ id: "frenagem", nome: "Frenagem", tecla: "2" }),
    // PONTO IDEAL (09/11 ~22h30, painel p1fast-frenagem-grafico-unico-2232): a aba que junta ponto × saída × tempo
    Object.freeze({ id: "ponto", nome: "Ponto ideal", tecla: "3" }),
    // 22/11 (Flávio: «a aba Vision, que é a visão dos dados da FuelTech 470 na tela»): o NOME na tela é «Vision»; id e tecla 4 ficam.
    // 22/11 ~18h3x (Flávio: «no nome da aba nova, você botou Vision, bota FT470, espaço, Vision»): o botão é «FT470 Vision».
    Object.freeze({ id: "motor", nome: "FT470 Vision", tecla: "4", comPiloto: true }),
    Object.freeze({ id: "suspensao", nome: "Suspensão", tecla: "5" }),
    // EQUIPAMENTOS (21/11/2026): o Celta em 3D com o status de cada equipamento — conta em cerebro-tv-equipamentos.js.
    // 22/11 (Flávio: «a aba equipamentos passa a chamar de telemetria»): o NOME na tela é «Telemetria»; id e tecla 6 ficam.
    Object.freeze({ id: "equipamentos", nome: "Telemetria", tecla: "6" }),
    // CÂMBIO (26/11/2026 ~21h38, Flávio: «vamos criar uma aba câmbio [...] mantenha o gráfico do lado esquerdo [...] em cima do vídeo
    // dele andando, e no resto da tela, no mesmo padrão, no mesmo tamanho [...] as informações do câmbio»): a coluna do piloto da
    // FT470 Vision + o câmbio (pacoteCambio abaixo; a conta da redução mora em cambio-reducoes.js). Última da fila, tecla 7.
    Object.freeze({ id: "cambio", nome: "Câmbio", tecla: "7", comPiloto: true })
  ]);
  var num11 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  var xy = (p) => p && p.x != null ? { x: p.x, y: p.y } : null;
  var ponto = (p) => p ? { m: num11(p.m), x: num11(p.x), y: num11(p.y), kmh: num11(p.kmh) } : null;
  var r311 = (v) => Math.round(v * 1e3) / 1e3;
  var r113 = (v) => Math.round(v * 10) / 10;
  function freadasEnxuto(F2) {
    return {
      ok: !!F2.ok,
      motivo: F2.motivo || null,
      temG: !!F2.temG,
      noPontoM: FREOU_NO_PONTO_M,
      // erro 10: a régua do «freou no ponto» que a tela escreve na legenda (a cor vem de foraDoPonto)
      ref: F2.ref ? { n: F2.ref.n, tempoS: num11(F2.ref.tempoS) } : null,
      voltas: (F2.voltas || []).map((v) => ({
        n: v.n,
        tempoS: num11(v.tempoS),
        valida: !!v.valida,
        deltaMelhorS: num11(v.deltaMelhorS),
        somaCurvasS: num11(v.somaCurvasS)
      })),
      curvas: (F2.curvas || []).map((c) => ({
        nome: c.nome,
        entrada: xy(c.entrada),
        apice: xy(c.apice),
        saida: xy(c.saida),
        faixaM: num11(c.consistencia && c.consistencia.faixaM),
        passagens: c.passagens.map((p) => ({
          volta: p.volta,
          ok: !!p.ok,
          motivo: p.motivo || null,
          freou: !!p.freou,
          pisou: ponto(p.inicio),
          soltou: ponto(p.fim),
          minima: ponto(p.minima),
          distM: num11(p.distanciaFrenagemM),
          perdeuKmh: num11(p.perdeuKmh),
          picoG: num11(p.picoG),
          gMedio: num11(p.gMedio),
          tempoS: num11(p.tempoS),
          deltaS: num11(p.deltaS),
          vsRefM: num11(p.vsRef && p.vsRef.freouM),
          foraDoPonto: freouForaDoPonto(num11(p.vsRef && p.vsRef.freouM))
          // true = pinta (mais de noPontoM), false = no ponto, null = sem medida
        }))
      }))
    };
  }
  var SEM_VOLTA = Object.freeze({ ok: false, motivo: "nenhuma volta fechada", temG: false, noPontoM: FREOU_NO_PONTO_M, ref: null, voltas: [], curvas: [] });
  function criarFreadasDaSessao() {
    let pontosVistos = null, chaveVista = null, ultimaVista = null, cache = null;
    const pagina = criarPaginaAoVivo(), memo3 = /* @__PURE__ */ new WeakMap();
    return {
      ler(cerebro2, snap) {
        const pontos = cerebro2 && typeof cerebro2.pontosAceitos === "function" ? cerebro2.pontosAceitos() : null;
        const voltas = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
        const n = voltas.length;
        const acabou = !!snap && (snap.fresco === false || !!(snap.parado && snap.parado.contada));
        const chave = n + "|" + voltas.map((v) => v.descarte || "").join(",") + "|" + (acabou ? "fim" : "vivo");
        const ultima = n ? voltas[n - 1] : null;
        if (cache && pontos === pontosVistos && chave === chaveVista && ultima === ultimaVista) return cache;
        pontosVistos = pontos;
        chaveVista = chave;
        ultimaVista = ultima;
        if (!n) cache = SEM_VOLTA;
        else if (!pontos || !pontos.length) cache = { ...SEM_VOLTA, motivo: "o cérebro não guarda os pontos (opção guardarPontos desligada)" };
        else cache = freadasEnxuto(analisarFreadas(pagina.ler(cerebro2, { transmissaoAcabou: acabou }), { memo: memo3 }));
        return cache;
      },
      /** Por onde saiu a última página das freadas (ao vivo, ou o caminho antigo e por quê) — régua e medição. */
      caminho() {
        return pagina.caminho();
      }
    };
  }
  function criarFrenagemDaSessao() {
    let pontosVistos = null, chaveVista = null, ultimaVista = null, cache = null, paginaVista = null;
    const pagina = criarPaginaAoVivo();
    return {
      /** a página da volta usada no último pacote (a aba Ponto ideal reaproveita: não remonta a página) */
      pagina() {
        return paginaVista;
      },
      ler(cerebro2, snap) {
        const pontos = cerebro2 && typeof cerebro2.pontosAceitos === "function" ? cerebro2.pontosAceitos() : null;
        const voltas = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
        const n = voltas.length;
        const acabou = !!snap && (snap.fresco === false || !!(snap.parado && snap.parado.contada));
        const chave = n + "|" + voltas.map((v) => v.descarte || "").join(",") + "|" + (acabou ? "fim" : "vivo");
        const ultima = n ? voltas[n - 1] : null;
        if (cache && pontos === pontosVistos && chave === chaveVista && ultima === ultimaVista) return cache;
        pontosVistos = pontos;
        chaveVista = chave;
        ultimaVista = ultima;
        if (!n) cache = { ok: false, motivo: "nenhuma volta fechada", temG: false, ref: null, voltas: [], trechos: [] };
        else if (!pontos || !pontos.length) cache = { ok: false, motivo: "o cérebro não guarda os pontos (opção guardarPontos desligada)", temG: false, ref: null, voltas: [], trechos: [] };
        else {
          paginaVista = pagina.ler(cerebro2, { transmissaoAcabou: acabou });
          cache = analisarFrenagemPorTrecho(paginaVista);
        }
        return cache;
      }
    };
  }
  function criarPontoIdealDaSessao(frenagemCasa) {
    const casa = frenagemCasa || criarFrenagemDaSessao();
    let frVisto = null, cache = null;
    return {
      ler(cerebro2, snap) {
        const fr = casa.ler(cerebro2, snap);
        if (cache && fr === frVisto) return cache;
        frVisto = fr;
        cache = analisarPontoIdeal(casa.pagina(), fr);
        return cache;
      }
    };
  }
  function juntarPaginasDoDia(paginas) {
    const comVolta = (paginas || []).map((pg, k) => ({ pg, k })).filter(({ pg }) => pg && Array.isArray(pg.voltas) && pg.voltas.length && pg.trechos && Array.isArray(pg.trechos.lista));
    if (!comVolta.length) return null;
    const ultima = comVolta[comVolta.length - 1].pg, nomes = (pg) => pg.trechos.lista.map((t) => t && t.nome).join("|");
    const mesmas = comVolta.filter(({ pg }) => nomes(pg) === nomes(ultima));
    let n = 0;
    const voltas = [];
    mesmas.forEach(({ pg }, j) => {
      for (const v of pg.voltas) voltas.push({ ...v, n: ++n, nNaSessao: v.n, sessaoDoDia: j + 1 });
    });
    return {
      ...ultima,
      voltas,
      sessao: { ...ultima.sessao || {}, temG: mesmas.some(({ pg }) => !!(pg.sessao && pg.sessao.temG)) },
      dia: { sessoes: mesmas.length, voltas: n, de: mesmas.map(({ k }) => k) }
    };
  }
  var fontesDoDia = /* @__PURE__ */ new WeakMap();
  function pontoIdealDoDia(sessoes, { guardarFontes = false } = {}) {
    return pontoIdealDasPaginas((sessoes || []).map(paginaDaSessao), { guardarFontes });
  }
  function paginaDaSessao(si) {
    if (!si || !si.cerebro || !si.snap) return null;
    return criarPaginaAoVivo().ler(si.cerebro, { transmissaoAcabou: true });
  }
  function pontoIdealDasPaginas(paginas, { guardarFontes = false } = {}) {
    const pg = juntarPaginasDoDia(paginas);
    if (!pg) return { ok: false, motivo: "nenhuma volta fechada nas sessões do dia", trechos: [] };
    const fr = analisarFrenagemPorTrecho(pg), P = analisarPontoIdeal(pg, fr), R2 = { ...P, dia: pg.dia };
    if (guardarFontes) fontesDoDia.set(R2, { pagina: pg, frenagem: fr });
    return R2;
  }
  function fontesDoPontoDoDia(P) {
    return P && typeof P === "object" && fontesDoDia.get(P) || null;
  }
  var CANAIS_MOTOR = Object.freeze([
    Object.freeze({ chave: "rpm", nome: "Rotação", unidade: "rpm", casas: 0, passo: 1e3 }),
    Object.freeze({ chave: "tpsPct", nome: "Borboleta (TPS)", unidade: "%", casas: 0, passo: 10 }),
    Object.freeze({ chave: "mapBar", nome: "Pressão no coletor (MAP)", unidade: "bar", casas: 2, passo: 0.25 }),
    Object.freeze({ chave: "lambda", nome: "Lambda (mistura)", unidade: "", casas: 2, passo: 0.1 }),
    Object.freeze({ chave: "ignicaoAvancoDeg", nome: "Avanço de ignição", unidade: "°", casas: 1, passo: 10 }),
    Object.freeze({ chave: "injecaoDutyAPct", nome: "Injeção (duty do banco A)", unidade: "%", casas: 0, passo: 10 }),
    Object.freeze({ chave: "waterTempC", nome: "Temperatura da água", unidade: "°C", casas: 0, passo: 20 }),
    Object.freeze({ chave: "airTempC", nome: "Temperatura do ar", unidade: "°C", casas: 0, passo: 10 }),
    Object.freeze({ chave: "oilTempC", nome: "Temperatura do óleo", unidade: "°C", casas: 0, passo: 25 }),
    Object.freeze({ chave: "oilPressBar", nome: "Pressão do óleo", unidade: "bar", casas: 1, passo: 1 }),
    Object.freeze({ chave: "fuelPressBar", nome: "Pressão do combustível", unidade: "bar", casas: 1, passo: 1 }),
    Object.freeze({ chave: "batteryV", nome: "Bateria", unidade: "V", casas: 1, passo: 1 })
  ]);
  var CANAL_MARCHA = Object.freeze({ chave: "marcha", nome: "Marcha", unidade: "", casas: 0 });
  var MOTOR_SEM_LUGAR_NO_CANAL = Object.freeze([
    "lambda alvo e correção",
    "tempo de injeção por bico",
    "velocidade de cada roda"
  ]);
  var EXTRAS_DA_VIGIA = Object.freeze(["accelYg", "pedalFreioPct"]);
  function criarLeitorMotor() {
    let n = 0, ultimaT = null, fonte = null;
    const lidos = CANAIS_MOTOR.concat([CANAL_MARCHA]);
    const canais = {};
    for (const c of lidos) canais[c.chave] = { n: 0, valor: null };
    let extras = {};
    const vigia2 = criarVigiaMotor();
    return {
      /** amostra = payload do evento 'sample' do canal; agoraMs = relógio da tela (o mesmo que vai no estado). */
      amostra(s, agoraMs) {
        if (!s || typeof s !== "object") return false;
        let teve = false;
        for (const c of lidos) {
          const v = num11(s[c.chave]);
          if (v != null) {
            canais[c.chave].n++;
            canais[c.chave].valor = v;
            teve = true;
          }
        }
        if (!teve) return false;
        n++;
        ultimaT = num11(agoraMs);
        fonte = typeof s.source === "string" ? s.source : null;
        extras = {};
        for (const k of EXTRAS_DA_VIGIA) extras[k] = num11(s[k]);
        const valores = { ...extras };
        for (const c of lidos) valores[c.chave] = canais[c.chave].valor;
        vigia2.avaliar(valores, ultimaT);
        return true;
      },
      estado() {
        return { n, ultimaT, fonte, canais: JSON.parse(JSON.stringify(canais)), vigia: vigia2.estado() };
      },
      reiniciar() {
        n = 0;
        ultimaT = null;
        fonte = null;
        extras = {};
        vigia2.reiniciar();
        for (const k of Object.keys(canais)) canais[k] = { n: 0, valor: null };
      }
    };
  }
  function banda(b, esc) {
    return [fracEscala(b[0] == null ? esc[0] : b[0], esc), fracEscala(b[1] == null ? esc[1] : b[1], esc)];
  }
  function fracEscala(v, esc) {
    if (v == null || !esc) return null;
    const [a, b] = esc;
    return r311(Math.max(0, Math.min(1, (v - a) / (b - a))));
  }
  function pacoteMotor(snap, motor, agoraMs) {
    const m = motor || { n: 0, ultimaT: null, fonte: null, canais: {} };
    const haS = m.ultimaT != null && num11(agoraMs) != null ? r311((agoraMs - m.ultimaT) / 1e3) : null;
    const voltas = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
    const km = m.canais[CANAL_MARCHA.chave] || { n: 0, valor: null };
    const vg = m.vigia || { valores: {}, extremos: {}, toques: {}, riscoAte: {}, conjuntos: [] };
    const vivo = m.n > 0 && haS != null && haS * 1e3 <= SEM_AMOSTRA_MS;
    const riscos = vivo ? vg.conjuntos.filter((r) => r.ate >= agoraMs).map((r) => ({ id: r.id, nome: r.nome, sinais: r.sinais, membros: r.membros, desde: r.desde })) : [];
    return {
      nome: "Vision",
      injecao: "FuelTech FT470",
      temFonte: m.n > 0,
      vivo,
      amostras: m.n,
      fonte: m.fonte,
      ultimaHaS: haS,
      semFonteTexto: m.n > 0 ? null : "Nenhuma amostra do motor chegou ao canal nesta sessão. A leitura da FuelTech pelo notebook ainda não existe (fila da arquitetura, item 10).",
      canais: CANAIS_MOTOR.map((c) => {
        const k = m.canais[c.chave] || { n: 0, valor: null };
        const esc = ESCALAS[c.chave];
        const valor = k.n ? k.valor : null;
        const fx = FAIXAS_MOTOR[c.chave] || null;
        const ext = vg.extremos[c.chave] || null, tq = vg.toques[c.chave] || null;
        const estado = valor == null ? null : estadoDoCanal(c.chave, valor, vg.valores);
        const lim = fx && fx.limite ? fx.limite : null;
        let alerta = null;
        if (vivo && valor != null && vg.riscoAte[c.chave] != null && vg.riscoAte[c.chave] >= agoraMs && lim) {
          alerta = { tipo: "proprio", texto: (lim.lado === "superior" ? "acima do limite de " : "abaixo do limite de ") + nbr(lim.valor, c.casas) + (c.unidade ? " " + c.unidade : "") };
        } else if (vivo) {
          const conj = riscos.find((r) => r.membros.includes(c.chave));
          if (conj) alerta = { tipo: "conjunto", texto: conj.nome };
        }
        return {
          chave: c.chave,
          nome: c.nome,
          unidade: c.unidade,
          casas: c.casas,
          valor,
          n: k.n,
          min: esc[0],
          max: esc[1],
          passo: c.passo,
          frac: fracEscala(valor, esc),
          // o estudo de 22/11 desenhado: frações da escala do desenho (0..1) — a tela não tem número de faixa nenhum
          faixa: fx && fx.otima ? {
            otima: banda(fx.otima, esc),
            atencao: fx.atencao.map((b) => banda(b, esc)),
            risco: fx.risco.map((b) => banda(b, esc)),
            limite: { valor: lim.valor, lado: lim.lado, frac: fracEscala(lim.valor, esc), texto: nbr(lim.valor, c.casas) },
            quando: fx.quando ? CONDICOES[fx.quando].texto : null
          } : null,
          papel: fx && fx.papel ? fx.papel : null,
          estado,
          // o «ponteirinho» que fica marcado: o pior valor da sessão no lado do limite; bateu = passou do limite ao menos 1 vez
          extremo: ext && lim ? {
            valor: ext.valor,
            frac: fracEscala(ext.valor, esc),
            rotulo: lim.lado === "superior" ? "máx" : "mín",
            texto: nbr(ext.valor, c.casas),
            bateu: !!(tq && tq.n > 0),
            toques: tq ? tq.n : 0
          } : null,
          alerta
        };
      }),
      riscos,
      emRisco: vivo && (riscos.length > 0 || Object.keys(vg.riscoAte).some((k) => vg.riscoAte[k] >= agoraMs)),
      faixasNota: VERSAO_FAIXAS,
      marcha: { valor: km.n ? km.valor : null, n: km.n },
      semLugarNoCanal: MOTOR_SEM_LUGAR_NO_CANAL.slice(),
      trocas: {
        provavel: true,
        total: snap && snap.trocas ? snap.trocas.total : 0,
        porVolta: voltas.map((v) => ({
          n: v.n,
          tempoS: num11(v.tempoS),
          descarte: v.descarte || null,
          trocas: typeof v.trocas === "number" ? v.trocas : null,
          buracoMedioS: num11(v.trocaBuracoMedioS)
        })),
        voltaAtual: snap && snap.trocas && Array.isArray(snap.trocas.volta) ? snap.trocas.volta.length : 0
      }
    };
  }
  var REDUCOES_NA_TELA = 8;
  var VOLTAS_NA_GRADE = 4;
  var PONTOS_NO_ENVELOPE = 60;
  var ordinal = (g) => num11(g) == null ? "—" : Math.round(g) + "ª";
  var ESTADO_DO_ENVELOPE = Object.freeze({ verde: "otima", amarelo: "atencao", vermelho: "risco" });
  var CAMBIO_VAZIO = Object.freeze({
    n: 0,
    nRpm: 0,
    nMarcha: 0,
    ultimaT: null,
    fonte: null,
    limite: LIMITE_RPM,
    marcha: null,
    marchaAgora: null,
    rpmAgora: null,
    cadenciaHz: null,
    medindo: null,
    reducoes: [],
    subidas: [],
    curvas: []
  });
  function pacoteCambio(snap, cambio, motor, agoraMs) {
    const c = cambio || CAMBIO_VAZIO;
    const L = num11(c.limite) || LIMITE_RPM, env = envelopeRpm(L);
    const haS = c.ultimaT != null && num11(agoraMs) != null ? r311((agoraMs - c.ultimaT) / 1e3) : null;
    const vivo = c.n > 0 && haS != null && haS * 1e3 <= SEM_AMOSTRA_MS;
    const M = pacoteMotor(snap, motor, agoraMs);
    const rpmVision = M.canais.find((x) => x.chave === "rpm") || null;
    const escR = rpmVision ? [rpmVision.min, rpmVision.max] : null;
    const rpm = rpmVision ? {
      ...rpmVision,
      faixa: {
        otima: banda([env.verdeDesde, env.vermelhoAcimaDe], escR),
        atencao: [banda([null, env.verdeDesde], escR)],
        risco: [banda([env.vermelhoAcimaDe, null], escR)],
        limite: rpmVision.faixa ? rpmVision.faixa.limite : { valor: L, lado: "superior", frac: fracEscala(L, escR), texto: nbr(L, 0) },
        quando: null
      },
      estado: rpmVision.valor == null ? null : ESTADO_DO_ENVELOPE[corDaReducao(rpmVision.valor, L)] || null
    } : null;
    const esc = [ESCALA_ENVELOPE[0] * L, ESCALA_ENVELOPE[1] * L];
    const voltasSnap = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
    const atual = snap && snap.voltaAtual ? snap.voltaAtual : null;
    const tela = (r) => r ? {
      seq: r.seq,
      volta: r.volta,
      voltaTexto: r.volta == null ? "—" : "V" + r.volta,
      trecho: r.trecho || null,
      de: r.de,
      para: r.para,
      marchaTexto: ordinal(r.de) + " → " + ordinal(r.para),
      kmh: r.kmh,
      kmhTexto: r.kmh == null ? "—" : nbr(r.kmh, 0),
      pico: r.pico,
      picoTexto: r.pico == null ? "—" : nbr(r.pico, 0),
      pct: r.pct,
      pctTexto: r.pico == null ? "—" : pctNaTela(r.pico, L) + "%",
      cor: r.cor,
      frac: fracEscala(r.pico, esc),
      haS: num11(agoraMs) != null && r.t != null ? r113((agoraMs - r.t) / 1e3) : null,
      // onde e o resumo prontos (as duas telas escrevem igual): antes da 1ª volta não há volta nem trecho — diz isso, sem «—» solto
      ondeTexto: r.volta == null ? "antes da 1ª volta" : [r.trecho, "V" + r.volta].filter(Boolean).join(" · "),
      resumo: [
        ordinal(r.de) + " → " + ordinal(r.para),
        r.volta == null ? "antes da 1ª volta" : [r.trecho, "V" + r.volta].filter(Boolean).join(" · "),
        r.kmh == null ? null : nbr(r.kmh, 0) + " km/h"
      ].filter(Boolean).join(" · ")
    } : null;
    const reds = c.reducoes;
    const comCor = reds.filter((r) => r.cor);
    const pior = piorReducao(comCor, L);
    const conta = (lista2) => ({
      total: lista2.length,
      verde: lista2.filter((r) => r.cor === "verde").length,
      amarelo: lista2.filter((r) => r.cor === "amarelo").length,
      vermelho: lista2.filter((r) => r.cor === "vermelho").length
    });
    const nsComDado = new Set(reds.map((r) => r.volta).concat(c.curvas.map((x) => x.volta), c.subidas.map((x) => x.volta)).filter((v) => v != null));
    const todas = voltasSnap.map((v) => v.n).concat(atual && Number.isInteger(atual.n) ? [atual.n] : []).filter((v, i, a) => a.indexOf(v) === i);
    const ns = (todas.length ? todas : [...nsComDado].sort((a, b) => a - b)).filter((v) => nsComDado.has(v)).slice(-VOLTAS_NA_GRADE);
    const lista = snap && snap.trechos && Array.isArray(snap.trechos.lista) ? snap.trechos.lista : [];
    const curvasDaPista = lista.map((tr, k) => ({ i: k + 1, nome: tr.nome, tipo: tr.tipo })).filter((tr) => tr.tipo === "curva");
    const curvasLinhas = curvasDaPista.length ? curvasDaPista : [...new Map(c.curvas.map((x) => [x.i, { i: x.i, nome: x.nome }])).values()].sort((a, b) => a.i - b.i);
    const curvaDe2 = new Map(reds.map((r) => [r.seq, curvaDaReducao(r, lista)]));
    const voltaAVolta = {
      voltas: ns.map((n) => {
        const vs = voltasSnap.find((v) => v.n === n) || null, rv = reds.filter((r) => r.volta === n), sv = c.subidas.filter((x) => x.volta === n && x.rpm != null);
        const pv = piorReducao(rv, L);
        return {
          n,
          emCurso: !vs && !!atual && atual.n === n,
          tempoS: vs ? num11(vs.tempoS) : null,
          descarte: vs ? vs.descarte || null : null,
          ...conta(rv),
          pior: pv ? { picoTexto: nbr(pv.pico, 0), pctTexto: pctNaTela(pv.pico, L) + "%", cor: pv.cor } : null,
          subidas: c.subidas.filter((x) => x.volta === n).length,
          rpmSubida: sv.length ? Math.round(sv.reduce((s, x) => s + x.rpm, 0) / sv.length) : null
        };
      }),
      // célula = a marcha na mínima da curva naquela volta, NA COR da redução feita para ela (a pior, se mais de uma; sem redução = sem
      // cor — a curva foi feita sem reduzir). Redução sem leitura da mínima: a cor aparece mesmo assim, com «—» no lugar da marcha.
      curvas: curvasLinhas.map((tr) => ({
        i: tr.i,
        nome: tr.nome,
        marchas: ns.map((n) => {
          const x = c.curvas.find((q) => q.volta === n && q.i === tr.i);
          const rc = reds.filter((r) => {
            const cv = curvaDe2.get(r.seq);
            return cv && cv.volta === n && cv.i === tr.i;
          });
          const pc = piorReducao(rc, L);
          if (!x && !pc) return null;
          return {
            marcha: x ? x.marcha : null,
            kmh: x ? x.kmh : null,
            cor: pc ? pc.cor : null,
            reducoes: rc.length,
            pctTexto: pc ? pctNaTela(pc.pico, L) + "%" : null
          };
        })
      }))
    };
    return {
      nome: "Câmbio",
      injecao: "FuelTech FT470",
      temFonte: c.n > 0,
      temMarcha: c.nMarcha > 0,
      vivo,
      amostras: c.n,
      fonte: c.fonte,
      ultimaHaS: haS,
      cadenciaHz: c.cadenciaHz,
      semFonteTexto: c.n > 0 ? null : "Nenhuma amostra do motor chegou ao canal nesta sessão. A leitura da FuelTech pelo notebook ainda não existe (fila da arquitetura, item 10).",
      semMarchaTexto: c.n > 0 && c.nMarcha === 0 ? "A central não mandou a marcha nesta sessão: sem a marcha a redução não é medida." : null,
      // o limite da leitura: pelo canal chegam ~5 leituras por segundo (o notebook publica assim) — o pico pode ter sido maior
      cadenciaTexto: c.cadenciaHz == null ? null : "pico lido em " + nbr(c.cadenciaHz, 0) + " leituras por segundo" + (c.cadenciaHz < 50 ? " — o pico real pode ter sido maior" : ""),
      marcha: { valor: c.marchaAgora != null && c.marchaAgora >= 1 ? c.marchaAgora : null, neutro: c.marchaAgora === 0, n: c.nMarcha },
      rpm,
      // a barra na ordem da escala (amarelo · verde · vermelho); a legenda e os textos acham a faixa pela COR (porCor), nunca pela posição
      envelope: {
        limite: L,
        limiteTexto: nbr(L, 0),
        verdeDesde: env.verdeDesde,
        verdeDesdeTexto: nbr(env.verdeDesde, 0),
        escala: esc,
        escalaTexto: [nbr(esc[0], 0), nbr(esc[1], 0)],
        fracLimite: fracEscala(L, esc),
        fracVerde: fracEscala(env.verdeDesde, esc),
        faixas: [
          { cor: "amarelo", de: 0, ate: fracEscala(env.verdeDesde, esc), texto: "abaixo de " + nbr(env.verdeDesde, 0) },
          { cor: "verde", de: fracEscala(env.verdeDesde, esc), ate: fracEscala(env.vermelhoAcimaDe, esc), texto: nbr(env.verdeDesde, 0) + " a " + nbr(env.vermelhoAcimaDe, 0) },
          { cor: "vermelho", de: fracEscala(env.vermelhoAcimaDe, esc), ate: 1, texto: "acima de " + nbr(env.vermelhoAcimaDe, 0) }
        ],
        porCor: {
          verde: nbr(env.verdeDesde, 0) + " a " + nbr(env.vermelhoAcimaDe, 0),
          amarelo: "abaixo de " + nbr(env.verdeDesde, 0),
          vermelho: "acima de " + nbr(env.vermelhoAcimaDe, 0)
        },
        regraTexto: "verde de 85% do limite até o limite · amarelo abaixo de 85% · vermelho acima do limite",
        nota: "limite de redução = rotação máxima do motor (" + VERSAO_FAIXAS + ")"
      },
      contagem: conta(reds),
      medindo: c.medindo ? { marchaTexto: ordinal(c.medindo.de) + " → " + ordinal(c.medindo.para) } : null,
      ultima: tela(reds.length ? reds[reds.length - 1] : null),
      pior: tela(pior),
      reducoes: reds.slice(-REDUCOES_NA_TELA).reverse().map(tela),
      pontos: comCor.slice(-PONTOS_NO_ENVELOPE).map((r, k, a) => ({ frac: fracEscala(r.pico, esc), cor: r.cor, ultima: k === a.length - 1 })),
      voltaAVolta
    };
  }
  function mediana3(xs) {
    const a = xs.filter((x) => x != null).slice().sort((p, q) => p - q);
    if (!a.length) return null;
    return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
  }
  function trechoDe(lista, p) {
    if (!Array.isArray(lista)) return null;
    for (const t of lista) {
      const dentro2 = t.de <= t.ate ? p >= t.de && p < t.ate : p >= t.de || p < t.ate;
      if (dentro2) return t.nome;
    }
    return null;
  }
  var LUGARES_NA_TELA = 8;
  function lugaresDaTela(lugaresRepetidos2) {
    const todos = Array.isArray(lugaresRepetidos2) ? lugaresRepetidos2 : [];
    return todos.map((l, i) => ({ l, i })).sort((a, b) => b.l.voltas.length - a.l.voltas.length || Math.abs(num11(b.l.maxG) || 0) - Math.abs(num11(a.l.maxG) || 0) || a.i - b.i).slice(0, LUGARES_NA_TELA).map((o) => o.l).sort((a, b) => a.frac - b.frac);
  }
  function pacoteSuspensao(snap) {
    const s = snap || {};
    const pc = s.pancadas || { temGVert: false, total: 0, volta: [], lugaresRepetidos: [] };
    const tr = s.traseira || { temGiro: false, sinalAprendido: false, total: 0, volta: [] };
    const voltas = Array.isArray(s.voltas) ? s.voltas : [];
    const distVolta = mediana3(voltas.map((v) => num11(v.distM)));
    const lista = s.trechos && s.trechos.lista;
    return {
      temSensorCurso: false,
      semSensorTexto: "O carro não tem sensor de curso da suspensão. O que existe hoje sai do RaceBox: pancadas do G vertical e a traseira saindo pelo giro.",
      pancadas: {
        temGVert: !!pc.temGVert,
        limiteG: PANCADA_G,
        total: pc.total || 0,
        voltaAtual: Array.isArray(pc.volta) ? pc.volta.length : 0,
        // leituras do G vertical com o carro andando e quantas passam do limite (muita leitura acima = vibração do carro)
        leituras: pc.leituras || 0,
        pctAcima: pc.leituras ? Math.round(1e3 * (pc.leiturasAcima || 0) / pc.leituras) / 10 : null,
        porVolta: voltas.map((v) => ({
          n: v.n,
          tempoS: num11(v.tempoS),
          descarte: v.descarte || null,
          pancadas: typeof v.pancadas === "number" ? v.pancadas : 0,
          maxG: num11(v.pancadaMaxG)
        })),
        lugaresTotal: Array.isArray(pc.lugaresRepetidos) ? pc.lugaresRepetidos.length : 0,
        lugares: lugaresDaTela(pc.lugaresRepetidos).map((l) => ({
          frac: l.frac,
          m: distVolta != null ? Math.round(l.frac * distVolta) : null,
          trecho: trechoDe(lista, l.frac),
          voltas: l.voltas.slice(),
          n: l.n,
          maxG: num11(l.maxG),
          x: num11(l.x),
          y: num11(l.y)
        }))
      },
      traseira: {
        provavel: true,
        aConferir: tr.aConferir !== false,
        temGiro: !!tr.temGiro,
        sinalAprendido: !!tr.sinalAprendido,
        total: tr.total || 0,
        voltaAtual: Array.isArray(tr.volta) ? tr.volta.length : 0,
        porVolta: voltas.map((v) => ({ n: v.n, traseira: typeof v.traseira === "number" ? v.traseira : 0, maxDps: num11(v.traseiraMaxDps) }))
      }
    };
  }

  // web/command-box/cerebro/cerebro-curva-inteira.js
  var PERNAS = Object.freeze(["freada", "meio", "saida"]);
  var NOME_DA_PERNA = Object.freeze({ freada: "FREADA", meio: "MEIO DA CURVA", saida: "SAÍDA + RETA" });
  var PASSO_SERIE_M2 = 4;
  var PASSO_MAPA_M = 8;
  var MINIMA_CONTA_KMH = 1;
  var TOP = 3;
  var FREADA_ANTES_M = 30;
  var FREADA_DEPOIS_M = 30;
  var r114 = (x) => Math.round(x * 10) / 10;
  var r26 = (x) => Math.round(x * 100) / 100;
  var r312 = (x) => Math.round(x * 1e3) / 1e3;
  var num12 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  var mediana4 = (xs) => {
    const a = xs.filter((x) => x != null).sort((x, y) => x - y);
    if (!a.length) return null;
    const k = a.length >> 1;
    return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2;
  };
  var fmt2 = (v, casas) => Math.abs(v).toFixed(casas).replace(".", ",");
  function idxP2(perfil, alvo, de = 0) {
    for (let k = Math.max(0, de); k < perfil.length; k++) if (perfil[k].p >= alvo) return k;
    return -1;
  }
  function emD2(perfil, d, campo) {
    if (!perfil.length || d < perfil[0].d - 0.5 || d > perfil[perfil.length - 1].d + 0.5) return null;
    let lo = 0, hi = perfil.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (perfil[m].d <= d) lo = m;
      else hi = m;
    }
    const a = perfil[lo], b = perfil[hi];
    if (a[campo] == null || b[campo] == null) return null;
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    return a[campo] + (b[campo] - a[campo]) * f;
  }
  function janelaDaVolta(v, tr, prox, iniM, fimProxM) {
    const perfil = v && Array.isArray(v.perfil) ? v.perfil : null;
    if (!perfil || perfil.length < 3) return null;
    const iEnt = idxP2(perfil, tr.de);
    if (iEnt < 0) return null;
    const dEnt = perfil[iEnt].d;
    const iSai = idxP2(perfil, tr.ate, iEnt);
    if (iSai < 0) return null;
    let dFim;
    if (prox) {
      const iEntP = idxP2(perfil, prox.de, iSai);
      if (iEntP < 0) return null;
      dFim = perfil[iEntP].d + (fimProxM || 0);
    } else dFim = perfil[perfil.length - 1].d;
    if (!(dFim > dEnt + iniM)) return null;
    return { perfil, dEnt, iniM, fimM: dFim - dEnt };
  }
  function pernasDe(j, mSoltou, mRet) {
    const T = (m) => emD2(j.perfil, j.dEnt + m, "t");
    const a = T(j.iniM), b = T(mSoltou), c = T(mRet), d = T(j.fimM);
    if (a == null || b == null || c == null || d == null) return null;
    return { freada: b - a, meio: c - b, saida: d - c, total: d - a };
  }
  function lerAcao(perna, dm) {
    const minBaixa = dm.minimaKmh != null && dm.minimaKmh <= -MINIMA_CONTA_KMH;
    if (perna === "freada") {
      if (dm.pisouM != null && dm.pisouM <= -FREOU_NO_PONTO_M) return "frear " + fmt2(dm.pisouM, 0) + " m mais tarde";
      if (dm.kmhFimFreada != null && dm.kmhFimFreada <= -MINIMA_CONTA_KMH) return "frear menos: " + fmt2(dm.kmhFimFreada, 1) + " km/h mais lento ao fim da freada";
      return "freada mais lenta sem causa clara nos marcos";
    }
    if (perna === "meio") {
      if (minBaixa) return "mais velocidade no meio: mínima " + fmt2(dm.minimaKmh, 1) + " km/h abaixo";
      return "encurtar o trecho sem freio e sem acelerador";
    }
    if (minBaixa) return "mais velocidade na curva: mínima " + fmt2(dm.minimaKmh, 1) + " km/h abaixo";
    if (dm.retomadaM != null && dm.retomadaM >= FREOU_NO_PONTO_M) return "voltar a acelerar " + fmt2(dm.retomadaM, 0) + " m antes";
    if (dm.kmhSaida != null && dm.kmhSaida <= -IGUAL_KMH) return "acelerar mais cheio: saída " + fmt2(dm.kmhSaida, 1) + " km/h abaixo (mínima igual)";
    return "perda na reta sem causa clara na curva";
  }
  function naSerie(pts, m, campo) {
    if (m == null) return null;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k];
      if (m >= a.m && m <= b.m) {
        if (a[campo] == null || b[campo] == null) return null;
        return b.m > a.m ? a[campo] + (b[campo] - a[campo]) * (m - a.m) / (b.m - a.m) : a[campo];
      }
    }
    return null;
  }
  var forca = (g) => g == null ? null : r26(-g) + 0;
  function forma(pts) {
    return pts.map((p) => p.gf == null ? null : r312(-p.gf) + 0);
  }
  function freadaDaPassagem(pf, se, ehRef) {
    if (!pf || !pf.freou || !pf.pisou || !pf.soltou || !se || !Array.isArray(se.pts)) return null;
    const naLinha = (m) => forca(naSerie(se.pts, m, "g"));
    const fs = forma(se.pts), lisa = se.pts.map((q, k) => ({ m: q.m, fs: fs[k] }));
    const naForma = (m) => {
      const v = naSerie(lisa, m, "fs");
      return v == null ? null : r312(v) + 0;
    };
    return {
      volta: pf.volta,
      ref: !!ehRef,
      marcos: {
        pisou: { m: num12(pf.pisou.m), kmh: num12(pf.pisou.kmh), fLinha: naLinha(pf.pisou.m), fsLinha: naForma(pf.pisou.m) },
        pico: pf.pico ? { m: num12(pf.pico.m), f: forca(pf.pico.g), fLinha: naLinha(pf.pico.m), fsLinha: naForma(pf.pico.m) } : null,
        soltou: { m: num12(pf.soltou.m), kmh: num12(pf.soltou.kmh), fLinha: naLinha(pf.soltou.m), fsLinha: naForma(pf.soltou.m) },
        minima: pf.minima && pf.minima.m != null ? { m: num12(pf.minima.m), kmh: num12(pf.minima.kmh) } : null,
        retomada: pf.retomada && pf.retomada.m != null ? { m: num12(pf.retomada.m), kmh: num12(pf.retomada.kmh) } : null
      },
      medidas: {
        picoF: forca(pf.picoG),
        mediaF: forca(pf.intensidadeG),
        freioS: num12(pf.duracaoS),
        freioM: num12(pf.duracaoM),
        pressaoS: num12(pf.pressaoS),
        trailS: num12(pf.trailS),
        ataqueS: num12(pf.ataqueS),
        nivelAtaque: pf.nivelAtaque || null,
        nivelPisada: pf.nivelPisada || null,
        perdeuKmh: num12(pf.perdeuKmh)
      },
      tempo: pf.tempo || null,
      _pts: se.pts,
      _fs: fs
    };
  }
  function idealDoTrecho(g) {
    if (!g || typeof g !== "object") return null;
    const u = g.ultima && typeof g.ultima === "object" ? g.ultima : null, fx = Array.isArray(g.faixa) && g.faixa.length === 2 ? g.faixa : null;
    return {
      vale: g.vale === true,
      n: num12(g.n),
      minimo: num12(g.minimo),
      faltam: num12(g.faltam),
      motivo: g.motivo || null,
      gTopo: num12(g.gTopo),
      kmhTopo: num12(g.kmhTopo),
      faixa: fx && num12(fx[0]) != null && num12(fx[1]) != null ? [fx[0], fx[1]] : null,
      ultima: u && num12(u.volta) != null ? { volta: u.volta, g: num12(u.g), kmh: num12(u.kmh), onde: u.onde || null, ganhoKmh: num12(u.ganhoKmh) } : null
    };
  }
  function freadaDoTrecho(tf, pfRef, voltasComparadas) {
    const de = (volta, ehRef) => freadaDaPassagem(tf.passagens.find((q) => q.volta === volta), (tf.series || []).find((q) => q.volta === volta), ehRef);
    const ref = de(pfRef.volta, true);
    if (!ref) return null;
    const comps = voltasComparadas.map((v) => de(v, false)).filter(Boolean);
    const todas = [ref, ...comps];
    const fimDe = (x) => x.marcos.retomada ? Math.max(x.marcos.retomada.m, x.marcos.soltou.m) : x.marcos.soltou.m;
    const eixo = tf.eixo || {};
    let deM = Math.floor((Math.min(...todas.map((x) => x.marcos.pisou.m)) - FREADA_ANTES_M) / 10) * 10;
    let ateM = Math.ceil((Math.max(...todas.map(fimDe)) + FREADA_DEPOIS_M) / 10) * 10;
    if (num12(eixo.deM) != null) deM = Math.max(deM, eixo.deM);
    if (num12(eixo.ateM) != null) ateM = Math.min(ateM, eixo.ateM);
    let fMax = null, fMin = null, kmhMin = null, kmhMax = null;
    for (const x of todas) {
      x.pts = x._pts.map((q, k) => ({ m: q.m, f: forca(q.g), fs: x._fs[k], kmh: q.kmh == null ? null : q.kmh })).filter((q) => q.m >= deM - 1e-9 && q.m <= ateM + 1e-9);
      delete x._pts;
      delete x._fs;
      for (const q of x.pts) {
        if (q.f != null) {
          fMax = fMax == null ? q.f : Math.max(fMax, q.f);
          fMin = fMin == null ? q.f : Math.min(fMin, q.f);
        }
        if (q.kmh != null) {
          kmhMin = kmhMin == null ? q.kmh : Math.min(kmhMin, q.kmh);
          kmhMax = kmhMax == null ? q.kmh : Math.max(kmhMax, q.kmh);
        }
      }
      const d = (a, b, r) => a == null || b == null ? null : r(a - b) + 0;
      x.vsRef = x.ref ? null : {
        pisouM: d(x.marcos.pisou.m, ref.marcos.pisou.m, r114),
        foraDoPonto: Math.abs(x.marcos.pisou.m - ref.marcos.pisou.m) > FREOU_NO_PONTO_M,
        soltouM: d(x.marcos.soltou.m, ref.marcos.soltou.m, r114),
        picoF: d(x.medidas.picoF, ref.medidas.picoF, r26),
        mediaF: d(x.medidas.mediaF, ref.medidas.mediaF, r26),
        freioS: d(x.medidas.freioS, ref.medidas.freioS, r26),
        ataqueS: d(x.medidas.ataqueS, ref.medidas.ataqueS, r26),
        minimaKmh: d(x.marcos.minima ? x.marcos.minima.kmh : null, ref.marcos.minima ? ref.marcos.minima.kmh : null, r114)
      };
    }
    return {
      deM,
      ateM,
      fMax,
      fMin,
      kmhMin,
      kmhMax,
      guias: { freioF: forca(FREIO_G), soltouF: forca(SOLTOU_G), toqueF: forca(ACAO_G), tirouF: forca(TIROU_PE_G), filtroLeituras: FILTRO_LEITURAS },
      igual: { m: FREOU_NO_PONTO_M, s: IGUAL_S, kmh: IGUAL_KMH },
      feita: comps.length ? comps[comps.length - 1].volta : null,
      passagens: todas
    };
  }
  function analisarCurvaInteira(pagina, frenagem, ponto2) {
    const vazio = (motivo) => ({ ok: false, motivo, igualS: IGUAL_S, minimo: MIN_TENDENCIA, comparadasMax: MELHORES_NA_TELA, trechos: [], top: [], soma: null, rolagem: null });
    if (!ponto2 || !ponto2.ok) return vazio(ponto2 && ponto2.motivo ? ponto2.motivo : "o Ponto ideal ainda não tem pacote");
    if (!frenagem || !frenagem.ok) return vazio(frenagem && frenagem.motivo ? frenagem.motivo : "a Frenagem ainda não tem pacote");
    const lista = pagina && pagina.trechos && Array.isArray(pagina.trechos.lista) ? pagina.trechos.lista : [];
    const voltas = pagina && Array.isArray(pagina.voltas) ? pagina.voltas : [];
    const trechos = [];
    for (let k = 0; k < ponto2.trechos.length; k++) {
      const t = ponto2.trechos[k], tf = frenagem.trechos.find((x) => x.i === t.i), tr = lista[t.i];
      const seg = ponto2.trechos[k + 1] || null, prox = seg ? lista[seg.i] : null;
      const base = { i: t.i, nome: t.nome, ateNome: t.ateNome, prioridade: t.prioridade || null };
      const fora = (motivo) => {
        trechos.push({ ...base, ok: false, motivo });
      };
      if (!t.melhor || !tf || !tr) {
        fora("sem volta válida medida neste trecho");
        continue;
      }
      const pfRef = tf.passagens.find((p) => p.volta === t.melhor.volta);
      if (!pfRef || !pfRef.freou || !pfRef.soltou || !pfRef.retomada || pfRef.soltou.m == null || pfRef.retomada.m == null) {
        fora("a passagem de menor custo (V" + t.melhor.volta + ") não tem soltou/retomada medidos");
        continue;
      }
      const iniM = t.janela.iniM || 0, fimProxM = t.janela.fimProxM || 0;
      const jan = (volta) => janelaDaVolta(voltas.find((q) => q.n === volta), tr, prox, iniM, fimProxM);
      const jRef = jan(t.melhor.volta);
      const mSoltou = pfRef.soltou.m, mRet = Math.max(pfRef.retomada.m, mSoltou);
      const ref = jRef ? pernasDe(jRef, mSoltou, mRet) : null;
      if (!ref || !(jRef.fimM > mRet)) {
        fora("sem o relógio da passagem de menor custo nesta janela");
        continue;
      }
      const marcosDe = (pf, j) => ({
        pisouM: pf && pf.freou && pf.pisou ? num12(pf.pisou.m) : null,
        soltouM: pf && pf.freou && pf.soltou ? num12(pf.soltou.m) : null,
        minimaM: pf && pf.minima ? num12(pf.minima.m) : null,
        minimaKmh: pf && pf.minima ? num12(pf.minima.kmh) : null,
        retomadaM: pf && pf.retomada ? num12(pf.retomada.m) : null,
        kmhSaida: pf ? num12(pf.kmhSaida) : null,
        kmhFimFreada: j ? (() => {
          const q = emD2(j.perfil, j.dEnt + mSoltou, "kmh");
          return q == null ? null : r114(q);
        })() : null
      });
      const marcosRef = marcosDe(pfRef, jRef);
      const passagens = [];
      for (const p of t.passagens) {
        if (!p.valida || p.totalS == null) continue;
        const j = jan(p.volta), x = j ? pernasDe(j, mSoltou, mRet) : null;
        if (!x) continue;
        const pf = tf.passagens.find((q) => q.volta === p.volta);
        passagens.push({
          volta: p.volta,
          ref: p.volta === t.melhor.volta,
          totalS: r312(x.total),
          perda: { freada: r312(x.freada - ref.freada), meio: r312(x.meio - ref.meio), saida: r312(x.saida - ref.saida), total: r312(x.total - ref.total) },
          marcos: marcosDe(pf, j),
          _j: j
        });
      }
      const comparadas = passagens.filter((p) => !p.ref).sort((a, b) => a.volta - b.volta).slice(-MELHORES_NA_TELA);
      const tipica = comparadas.length ? Object.fromEntries([...PERNAS, "total"].map((q) => [q, r312(mediana4(comparadas.map((p) => p.perda[q])))])) : null;
      const dif = (campo) => {
        const m = mediana4(comparadas.map((p) => p.marcos[campo] != null && marcosRef[campo] != null ? p.marcos[campo] - marcosRef[campo] : null));
        return m == null ? null : r114(m);
      };
      const dm = { pisouM: dif("pisouM"), minimaM: dif("minimaM"), minimaKmh: dif("minimaKmh"), retomadaM: dif("retomadaM"), kmhSaida: dif("kmhSaida"), kmhFimFreada: dif("kmhFimFreada") };
      let elo = null;
      if (tipica) {
        const maior = PERNAS.map((q) => ({ perna: q, s: tipica[q] })).sort((a, b) => b.s - a.s)[0];
        if (maior.s > IGUAL_S + 1e-9) elo = { perna: maior.perna, nome: NOME_DA_PERNA[maior.perna], s: maior.s, acao: lerAcao(maior.perna, dm) };
      }
      const xy3 = (m) => {
        if (m == null) return null;
        const x = emD2(jRef.perfil, jRef.dEnt + m, "x"), y = emD2(jRef.perfil, jRef.dEnt + m, "y");
        return x == null || y == null ? null : { x: r114(x), y: r114(y) };
      };
      const tip = (campo) => dm[campo] != null && marcosRef[campo] != null ? r114(marcosRef[campo] + dm[campo]) : null;
      const linha = (deM, ateM) => {
        const out = [];
        for (let m = deM; ; m = Math.min(ateM, m + PASSO_MAPA_M)) {
          const q = xy3(m);
          if (q) out.push([q.x, q.y]);
          if (m >= ateM) break;
        }
        return out;
      };
      const mapa2 = {
        pernas: { freada: linha(iniM, mSoltou), meio: linha(mSoltou, mRet), saida: linha(mRet, jRef.fimM) },
        ancora: t.mapa && (t.mapa.apice || t.mapa.entrada) ? { ...t.mapa.apice || t.mapa.entrada } : xy3(marcosRef.minimaM),
        ref: { pisou: xy3(marcosRef.pisouM), minima: xy3(marcosRef.minimaM), retomada: xy3(marcosRef.retomadaM) },
        tipica: { pisou: xy3(tip("pisouM")), minima: xy3(tip("minimaM")), retomada: xy3(tip("retomadaM")) }
      };
      const serieDe = (p) => {
        const j = p._j, pts = [], tRef0 = emD2(jRef.perfil, jRef.dEnt + iniM, "t"), t0 = emD2(j.perfil, j.dEnt + iniM, "t");
        const kS = (j.fimM - mRet) / (jRef.fimM - mRet);
        for (let m = iniM; m <= jRef.fimM + 1e-9; m = Math.min(jRef.fimM, m + PASSO_SERIE_M2)) {
          const mP = m <= mRet ? m : mRet + (m - mRet) * kS;
          const kmh = emD2(j.perfil, j.dEnt + mP, "kmh"), tp = emD2(j.perfil, j.dEnt + mP, "t"), trf = emD2(jRef.perfil, jRef.dEnt + m, "t");
          pts.push({ m: r114(m), kmh: kmh == null ? null : r114(kmh), dS: tp == null || trf == null || t0 == null || tRef0 == null ? null : r312(tp - t0 - (trf - tRef0)) });
          if (m >= jRef.fimM) break;
        }
        return { volta: p.volta, ref: p.ref, pts };
      };
      const refP = passagens.find((p) => p.ref);
      const series = [refP, ...comparadas].filter(Boolean).map(serieDe);
      const novo2 = {
        ...base,
        ok: true,
        motivo: null,
        refVolta: t.melhor.volta,
        refTotalS: r312(ref.total),
        refPernasS: { freada: r312(ref.freada), meio: r312(ref.meio), saida: r312(ref.saida) },
        limites: { iniM: r114(iniM), soltouM: r114(mSoltou), retomadaM: r114(mRet), fimM: r114(jRef.fimM) },
        marcosRef,
        difMarcos: dm,
        validas: passagens.length,
        comparadas: comparadas.map((p) => p.volta),
        regra: passagens.length >= MIN_TENDENCIA,
        faltam: Math.max(0, MIN_TENDENCIA - passagens.length),
        tipica,
        elo,
        mapa: mapa2,
        series,
        freada: freadaDoTrecho(tf, pfRef, comparadas.map((p) => p.volta)),
        ideal: idealDoTrecho(t.gIdeal),
        passagens: passagens.map(({ _j, ...p }) => p)
      };
      const validasAqui = new Set(passagens.filter((p) => !p.ref).map((p) => p.volta)), comps = comparadas.map((p) => p.volta);
      Object.defineProperty(novo2, "_validas", { enumerable: false, value: validasAqui });
      Object.defineProperty(novo2, "_comVolta", { enumerable: false, value: (volta) => validasAqui.has(volta) ? freadaDoTrecho(tf, pfRef, [.../* @__PURE__ */ new Set([...comps, volta])].sort((a, b) => a - b)) : null });
      trechos.push(novo2);
    }
    const bons = trechos.filter((t) => t.ok && t.tipica);
    const soma = bons.length ? { n: bons.length, ...Object.fromEntries([...PERNAS, "total"].map((q) => [q, r312(bons.reduce((s, t) => s + t.tipica[q], 0))])) } : null;
    const top = bons.filter((t) => t.elo).sort((a, b) => b.elo.s - a.elo.s || a.i - b.i).slice(0, TOP).map((t) => ({ i: t.i, nome: t.nome, perna: t.elo.perna, pernaNome: t.elo.nome, s: t.elo.s, acao: t.elo.acao }));
    const nComp = bons.length ? Math.max(...bons.map((t) => t.comparadas.length)) : 0;
    return {
      ok: bons.length > 0,
      motivo: bons.length ? null : trechos[0] && trechos[0].motivo || "nenhuma curva com passagem para comparar",
      igualS: IGUAL_S,
      minimo: MIN_TENDENCIA,
      comparadasMax: MELHORES_NA_TELA,
      nComparadas: nComp,
      trechos,
      top,
      soma,
      rolagem: ponto2.rolagem || null
    };
  }
  var memo = /* @__PURE__ */ new WeakMap();
  function curvaInteiraDoPacote(pagina, frenagem, ponto2) {
    if (!ponto2 || typeof ponto2 !== "object") return analisarCurvaInteira(pagina, frenagem, ponto2);
    const visto = memo.get(ponto2);
    if (visto && visto.fr === frenagem) return visto.pacote;
    const pacote = analisarCurvaInteira(pagina, frenagem, ponto2);
    memo.set(ponto2, { fr: frenagem, pacote });
    return pacote;
  }
  var memoVolta = /* @__PURE__ */ new WeakMap();
  function curvaComVolta(C, volta) {
    if (!C || !C.ok || !Array.isArray(C.trechos) || volta == null) return C;
    const falta = (t) => t.ok && t.freada && t._validas instanceof Set && t._validas.has(volta) && !t.freada.passagens.some((p) => p.volta === volta);
    let porVolta = memoVolta.get(C);
    if (porVolta && porVolta.has(volta)) return porVolta.get(volta);
    const precisa = C.trechos.some(falta);
    const out = precisa ? { ...C, trechos: C.trechos.map((t) => {
      if (!falta(t)) return t;
      const fr = t._comVolta(volta);
      return fr ? { ...t, freada: fr } : t;
    }) } : C;
    if (!porVolta) {
      porVolta = /* @__PURE__ */ new Map();
      memoVolta.set(C, porVolta);
    }
    porVolta.set(volta, out);
    return out;
  }

  // web/command-box/placas-equipamentos.js
  var LADOS = Object.freeze(["esq", "dir", "cima", "baixo"]);
  var FOLGAS = Object.freeze({ margem: 14, folga: 22, vao: 6, apego: 40 });
  var MAX_FILEIRAS = 2;
  var area = (r) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
  var cruza = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  function cortar(z, o) {
    if (!cruza(z, o)) return z;
    const op = [
      { x0: z.x0, y0: Math.max(z.y0, o.y1), x1: z.x1, y1: z.y1 },
      { x0: z.x0, y0: z.y0, x1: z.x1, y1: Math.min(z.y1, o.y0) },
      { x0: Math.max(z.x0, o.x1), y0: z.y0, x1: z.x1, y1: z.y1 },
      { x0: z.x0, y0: z.y0, x1: Math.min(z.x1, o.x0), y1: z.y1 }
    ];
    return op.reduce((m, r) => area(r) > area(m) ? r : m);
  }
  function empacotar(des, tam, ini, fim, vao) {
    const n = des.length, p = new Array(n);
    let c = ini;
    for (let i = 0; i < n; i++) {
      p[i] = Math.max(des[i], c);
      c = p[i] + tam[i] + vao;
    }
    let lim = fim;
    for (let i = n - 1; i >= 0; i--) {
      if (p[i] + tam[i] > lim) p[i] = lim - tam[i];
      lim = p[i] - vao;
    }
    if (n && p[0] < ini) {
      let d = ini;
      for (let i = 0; i < n; i++) {
        p[i] = d;
        d += tam[i] + vao;
      }
    }
    return p;
  }
  function distancia(a, r) {
    const dx = a.x < r.x0 ? r.x0 - a.x : a.x > r.x1 ? a.x - r.x1 : 0;
    const dy = a.y < r.y0 ? r.y0 - a.y : a.y > r.y1 ? a.y - r.y1 : 0;
    return Math.hypot(dx, dy);
  }
  function arrumarPlacas(e) {
    const W = +e.W, H = +e.H, k = e.escala > 0 ? +e.escala : 1;
    const M = FOLGAS.margem * k, F2 = FOLGAS.folga * k, V = FOLGAS.vao * k, APEGO = FOLGAS.apego * k;
    const evitar = (e.evitar || []).filter((o) => o && [o.x0, o.y0, o.x1, o.y1].every(Number.isFinite));
    const anterior = e.anterior || {};
    const saida = { modo: "lados", placas: {}, lados: {} };
    const itens = [];
    for (const it of e.itens || []) {
      const vis = (it.alvos || []).filter((a) => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.x > -20 && a.y > -20 && a.x < W + 20 && a.y < H + 20);
      if (!vis.length || !(it.w > 0) || !(it.h > 0)) continue;
      itens.push({ id: it.id, w: +it.w, h: +it.h, a: { x: vis.reduce((s, q) => s + q.x, 0) / vis.length, y: vis.reduce((s, q) => s + q.y, 0) / vis.length } });
    }
    if (!itens.length || !(W > 0) || !(H > 0)) return saida;
    const wMax = Math.max(...itens.map((i) => i.w)), hMax = Math.max(...itens.map((i) => i.h));
    const c = e.carro && [e.carro.x0, e.carro.y0, e.carro.x1, e.carro.y1].every(Number.isFinite) ? e.carro : { x0: W * 0.35, y0: H * 0.35, x1: W * 0.65, y1: H * 0.65 };
    const limpa = (z) => evitar.reduce(cortar, z);
    const cabeColuna = (z) => z.x1 - z.x0 >= wMax && z.y1 - z.y0 >= hMax;
    const cabeFileira = (z) => z.y1 - z.y0 >= hMax && z.x1 - z.x0 >= wMax;
    const zonas = {};
    const esq = limpa({ x0: M, y0: M, x1: c.x0 - F2, y1: H - M });
    const dir = limpa({ x0: c.x1 + F2, y0: M, x1: W - M, y1: H - M });
    if (cabeColuna(esq)) zonas.esq = esq;
    if (cabeColuna(dir)) zonas.dir = dir;
    const fx0 = zonas.esq ? zonas.esq.x1 + V : M, fx1 = zonas.dir ? zonas.dir.x0 - V : W - M;
    const cima = limpa({ x0: fx0, y0: M, x1: fx1, y1: c.y0 - F2 });
    const baixo = limpa({ x0: fx0, y0: c.y1 + F2, x1: fx1, y1: H - M });
    if (cabeFileira(cima)) zonas.cima = cima;
    if (cabeFileira(baixo)) zonas.baixo = baixo;
    const porFileira = (z) => Math.floor((z.x1 - z.x0 + V) / (wMax + V));
    const fileiras = (z) => Math.min(MAX_FILEIRAS, Math.floor((z.y1 - z.y0 + V) / (hMax + V)));
    const cap2 = {};
    for (const l of Object.keys(zonas)) {
      const z = zonas[l];
      cap2[l] = l === "esq" || l === "dir" ? Math.floor((z.y1 - z.y0 + V) / (hMax + V)) : porFileira(z) * Math.min(1, fileiras(z));
    }
    const pares = [];
    for (const it of itens) for (const l of Object.keys(zonas)) {
      pares.push({ it, l, d: distancia(it.a, zonas[l]) - (anterior[it.id] === l ? APEGO : 0) });
    }
    pares.sort((p, q) => p.d - q.d || LADOS.indexOf(p.l) - LADOS.indexOf(q.l) || (p.it.id < q.it.id ? -1 : 1));
    const lado = {}, usado = {};
    const distribuir = () => {
      for (const p of pares) {
        if (lado[p.it.id] || (usado[p.l] || 0) >= cap2[p.l]) continue;
        lado[p.it.id] = p.l;
        usado[p.l] = (usado[p.l] || 0) + 1;
      }
    };
    distribuir();
    if (itens.some((it) => !lado[it.id])) {
      for (const l of ["cima", "baixo"]) if (zonas[l]) cap2[l] = porFileira(zonas[l]) * fileiras(zonas[l]);
      distribuir();
    }
    if (itens.some((it) => !lado[it.id])) {
      const yTopo = usado.cima ? c.y0 - F2 + V : M, yFundo = usado.baixo ? c.y1 + F2 - V : H - M;
      if (!zonas.esq) {
        const z = limpa({ x0: M, y0: yTopo, x1: M + wMax, y1: yFundo });
        if (cabeColuna(z)) {
          zonas["borda-esq"] = z;
          cap2["borda-esq"] = Math.floor((z.y1 - z.y0 + V) / (hMax + V));
        }
      }
      if (!zonas.dir) {
        const z = limpa({ x0: W - M - wMax, y0: yTopo, x1: W - M, y1: yFundo });
        if (cabeColuna(z)) {
          zonas["borda-dir"] = z;
          cap2["borda-dir"] = Math.floor((z.y1 - z.y0 + V) / (hMax + V));
        }
      }
      pares.length = 0;
      for (const it of itens) if (!lado[it.id]) {
        for (const l of ["borda-esq", "borda-dir"]) if (zonas[l]) {
          pares.push({ it, l, d: distancia(it.a, zonas[l]) - (anterior[it.id] === l ? APEGO : 0) });
        }
      }
      pares.sort((p, q) => p.d - q.d || (p.l < q.l ? -1 : p.l > q.l ? 1 : 0) || (p.it.id < q.it.id ? -1 : 1));
      distribuir();
      if (usado["borda-esq"] || usado["borda-dir"]) saida.modo = "misto";
    }
    let bordas = itens.some((it) => !lado[it.id]);
    const por = (l) => itens.filter((it) => lado[it.id] === l);
    const coluna = (lista, z, l, encostaDireita) => {
      lista.sort((p, q) => p.a.y - q.a.y || p.a.x - q.a.x);
      const ys = empacotar(lista.map((it) => it.a.y - it.h / 2), lista.map((it) => it.h), z.y0, z.y1, V);
      lista.forEach((it, i) => {
        saida.placas[it.id] = { x: encostaDireita ? z.x1 - it.w : z.x0, y: ys[i], w: it.w, h: it.h, lado: l };
        saida.lados[it.id] = l;
      });
    };
    const fileira = (lista, z, l) => {
      lista.sort((p, q) => p.a.x - q.a.x || p.a.y - q.a.y);
      const n = Math.max(1, Math.ceil(lista.length / Math.max(1, porFileira(z))));
      for (let f = 0; f < n; f++) {
        const linha = lista.filter((_, i) => i % n === f);
        const xs = empacotar(linha.map((it) => it.a.x - it.w / 2), linha.map((it) => it.w), z.x0, z.x1, V);
        const y = l === "cima" ? z.y1 - hMax - f * (hMax + V) : z.y0 + f * (hMax + V);
        linha.forEach((it, i) => {
          saida.placas[it.id] = { x: xs[i], y: l === "cima" ? y + hMax - it.h : y, w: it.w, h: it.h, lado: l };
          saida.lados[it.id] = l;
        });
      }
    };
    if (!bordas) {
      if (zonas.esq) coluna(por("esq"), zonas.esq, "esq", true);
      if (zonas.dir) coluna(por("dir"), zonas.dir, "dir", false);
      if (zonas.cima) fileira(por("cima"), zonas.cima, "cima");
      if (zonas.baixo) fileira(por("baixo"), zonas.baixo, "baixo");
      if (zonas["borda-esq"]) coluna(por("borda-esq"), zonas["borda-esq"], "borda-esq", false);
      if (zonas["borda-dir"]) coluna(por("borda-dir"), zonas["borda-dir"], "borda-dir", true);
      return saida;
    }
    saida.modo = "bordas";
    saida.placas = {};
    saida.lados = {};
    const bE = limpa({ x0: M, y0: M, x1: M + wMax, y1: H - M }), bD = limpa({ x0: W - M - wMax, y0: M, x1: W - M, y1: H - M });
    const capE = Math.max(0, Math.floor((bE.y1 - bE.y0 + V) / (hMax + V))), capD = Math.max(0, Math.floor((bD.y1 - bD.y0 + V) / (hMax + V)));
    const ordem = itens.slice().sort((p, q) => p.a.x - q.a.x || p.a.y - q.a.y);
    const querE = (it) => it.a.x - (anterior[it.id] === "borda-esq" ? APEGO : anterior[it.id] === "borda-dir" ? -APEGO : 0) < W / 2;
    let le = ordem.filter(querE), ld = ordem.filter((it) => !querE(it));
    while (le.length > capE && ld.length < capD) ld.unshift(le.pop());
    while (ld.length > capD && le.length < capE) le.push(ld.shift());
    coluna(le, bE, "borda-esq", false);
    coluna(ld, bD, "borda-dir", true);
    return saida;
  }

  // web/command-box/cerebro/cerebro-curva-play.js
  var ANTES_M = 50;
  var DEPOIS_M = 50;
  var r115 = (v) => Math.round(v * 10) / 10 + 0;
  var r27 = (v) => Math.round(v * 100) / 100 + 0;
  var r313 = (v) => Math.round(v * 1e3) / 1e3 + 0;
  var num13 = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
  function idxP3(perfil, alvo, de = 0) {
    for (let k = Math.max(0, de); k < perfil.length; k++) if (perfil[k].p >= alvo) return k;
    return -1;
  }
  function emD3(perfil, d, campo) {
    if (!perfil.length || d < perfil[0].d || d > perfil[perfil.length - 1].d) return null;
    let lo = 0, hi = perfil.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (perfil[m].d <= d) lo = m;
      else hi = m;
    }
    const a = perfil[lo], b = perfil[hi];
    if (a[campo] == null || b[campo] == null) return null;
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    return a[campo] + (b[campo] - a[campo]) * f;
  }
  function linhasDaVolta(v, tr) {
    const perfil = v && Array.isArray(v.perfil) ? v.perfil : null;
    if (!perfil || perfil.length < 3) return null;
    const iE = idxP3(perfil, tr.de);
    if (iE < 0) return null;
    const iS = idxP3(perfil, tr.ate, iE);
    if (iS < 0) return null;
    return { perfil, dEnt: perfil[iE].d, dSai: perfil[iS].d };
  }
  function passagemNaJanela(L, deM, ateM) {
    const { perfil, dEnt } = L;
    const t0 = emD3(perfil, dEnt + deM, "t"), t1 = emD3(perfil, dEnt + ateM, "t");
    if (t0 == null || t1 == null || !(t1 > t0)) return null;
    const ponto2 = (d) => {
      const kmh = emD3(perfil, d, "kmh"), gl = emD3(perfil, d, "gl"), z = zeradoEm(perfil, d);
      let kp = 0;
      for (let j = 1; j < perfil.length; j++) if (Math.abs(perfil[j].d - d) < Math.abs(perfil[kp].d - d)) kp = j;
      return { s: r313(emD3(perfil, d, "t") - t0), m: r115(d - dEnt), kmh: kmh == null ? null : r115(kmh), f: gl == null || !z ? null : forcaMediana(perfil, kp) };
    };
    const pts = [ponto2(dEnt + deM)];
    for (let k = 0; k < perfil.length; k++) {
      const q = perfil[k];
      if (q.d <= dEnt + deM || q.d >= dEnt + ateM) continue;
      pts.push({ s: r313(q.t - t0), m: r115(q.d - dEnt), kmh: q.kmh == null ? null : r115(q.kmh), f: forcaMediana(perfil, k) });
    }
    pts.push(ponto2(dEnt + ateM));
    return { duracaoS: r313(t1 - t0), pts };
  }
  var MEDIANA_N = 5;
  function forcaMediana(perfil, k) {
    const meio2 = MEDIANA_N >> 1, xs = [];
    for (let j = k - meio2; j <= k + meio2; j++) {
      const q = perfil[j];
      if (q && q.gl != null && q.z !== false) xs.push(-q.gl);
    }
    if (xs.length < 3) return null;
    xs.sort((a, b) => a - b);
    const c = xs.length >> 1;
    return r313(xs.length % 2 ? xs[c] : (xs[c - 1] + xs[c]) / 2);
  }
  function zeradoEm(perfil, d) {
    let lo = 0, hi = perfil.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (perfil[m].d <= d) lo = m;
      else hi = m;
    }
    return perfil[lo].z !== false && perfil[hi].z !== false;
  }
  function segundoNoMetro(pts, m) {
    if (m == null || !pts.length || m < pts[0].m || m > pts[pts.length - 1].m) return null;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k];
      if (m >= a.m && m <= b.m) return r27(b.m > a.m ? a.s + (b.s - a.s) * (m - a.m) / (b.m - a.m) : a.s);
    }
    return null;
  }
  function playDaCurva(pagina, t) {
    const fora = (motivo) => ({ ok: false, motivo, i: t ? t.i : null, nome: t ? t.nome : null, passagens: [] });
    if (!t || !t.ok) return fora(t && t.motivo ? t.motivo : "curva sem pacote");
    if (!t.freada || !Array.isArray(t.freada.passagens) || !t.freada.passagens.length) return fora("curva sem a freada medida");
    const tr = pagina && pagina.trechos && Array.isArray(pagina.trechos.lista) ? pagina.trechos.lista[t.i] : null;
    if (!tr) return fora("trecho fora da pista única");
    const voltas = pagina && Array.isArray(pagina.voltas) ? pagina.voltas : [];
    const ref = t.freada.passagens.find((p) => p.ref) || t.freada.passagens[0];
    const linhas = /* @__PURE__ */ new Map();
    for (const p of t.freada.passagens) {
      const L = linhasDaVolta(voltas.find((v) => v.n === p.volta), tr);
      if (L) linhas.set(p.volta, L);
    }
    const LR = linhas.get(ref.volta);
    if (!LR) return fora("sem o GPS da melhor passagem (V" + ref.volta + ")");
    const saidaM = LR.dSai - LR.dEnt;
    let deM = -ANTES_M, ateM = saidaM + DEPOIS_M;
    for (const L of linhas.values()) {
      deM = Math.max(deM, L.perfil[0].d - L.dEnt);
      ateM = Math.min(ateM, L.perfil[L.perfil.length - 1].d - L.dEnt);
    }
    deM = r115(Math.ceil(deM * 10 - 1e-6) / 10);
    ateM = r115(Math.floor(ateM * 10 + 1e-6) / 10);
    if (!(ateM > deM + 10)) return fora("janela do play curta demais");
    const passagens = [];
    let fMax = null, kmhMin = null, kmhMax = null;
    for (const p of t.freada.passagens) {
      const L = linhas.get(p.volta);
      if (!L) continue;
      const x = passagemNaJanela(L, deM, ateM);
      if (!x) continue;
      for (const q of x.pts) {
        if (q.f != null) fMax = fMax == null ? q.f : Math.max(fMax, q.f);
        if (q.kmh != null) {
          kmhMin = kmhMin == null ? q.kmh : Math.min(kmhMin, q.kmh);
          kmhMax = kmhMax == null ? q.kmh : Math.max(kmhMax, q.kmh);
        }
      }
      const mk = p.marcos || {}, marco = (o, extra) => o && num13(o.m) != null ? { m: o.m, s: segundoNoMetro(x.pts, o.m), ...extra } : null;
      passagens.push({
        volta: p.volta,
        ref: !!p.ref,
        duracaoS: x.duracaoS,
        pts: x.pts,
        marcos: {
          pisou: marco(mk.pisou, { kmh: mk.pisou ? num13(mk.pisou.kmh) : null }),
          pico: marco(mk.pico, { f: mk.pico ? num13(mk.pico.f) : null }),
          soltou: marco(mk.soltou, { kmh: mk.soltou ? num13(mk.soltou.kmh) : null }),
          minima: marco(mk.minima, { kmh: mk.minima ? num13(mk.minima.kmh) : null })
        }
      });
    }
    if (!passagens.some((p) => p.volta === ref.volta)) return fora("sem o GPS da melhor passagem na janela");
    return { ok: true, motivo: null, i: t.i, nome: t.nome, deM, ateM, entradaM: 0, saidaM: r115(saidaM), fMax, kmhMin, kmhMax, passagens };
  }
  var memo2 = /* @__PURE__ */ new WeakMap();
  function playDoTrecho(pagina, t) {
    if (!t || typeof t !== "object") return playDaCurva(pagina, t);
    const visto = memo2.get(t);
    if (visto && visto.pagina === pagina) return visto.pacote;
    const pacote = playDaCurva(pagina, t);
    memo2.set(t, { pagina, pacote });
    return pacote;
  }

  // web/command-box/cerebro/catalogo-replay.js
  var SESSAO_MIN_S = 120;
  var ID_SESSAO = /^sessao-(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})/;
  var BRASILIA_MS = -3 * 3600 * 1e3;
  var SESSOES_DEV = { "21-06": { dia: "2026-06-21", hora: "gravação de DEV" } };
  var dd = (n) => (n < 10 ? "0" : "") + n;
  var r314 = (x) => Math.round(x * 1e3) / 1e3;
  function quandoDaSessao(id) {
    if (SESSOES_DEV[id]) {
      const d2 = SESSOES_DEV[id].dia;
      return { dia: d2, diaRotulo: d2.slice(8, 10) + "/" + d2.slice(5, 7), hora: SESSOES_DEV[id].hora };
    }
    const m = ID_SESSAO.exec(String(id || ""));
    if (!m) return null;
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + BRASILIA_MS);
    const dia = d.getUTCFullYear() + "-" + dd(d.getUTCMonth() + 1) + "-" + dd(d.getUTCDate());
    return { dia, diaRotulo: dd(d.getUTCDate()) + "/" + dd(d.getUTCMonth() + 1), hora: dd(d.getUTCHours()) + "h" + dd(d.getUTCMinutes()) };
  }
  function rotuloDaVolta(id, n, trechoNome) {
    const q = quandoDaSessao(id);
    return (trechoNome ? trechoNome + " · " : "") + "V" + n + (q ? " · " + q.diaRotulo + (/^\d/.test(q.hora) ? " " + q.hora : "") : "");
  }
  function sessoesPorData(lista, { minS = SESSAO_MIN_S, incluirDev = false } = {}) {
    const porDia = /* @__PURE__ */ new Map();
    const itens = (lista || []).slice();
    if (incluirDev) for (const id of Object.keys(SESSOES_DEV)) itens.push({ sessaoId: id, dev: true });
    for (const l of itens) {
      const id = l && l.sessaoId, q = quandoDaSessao(id);
      if (!q) continue;
      const duracaoS = Number.isFinite(l.inicioT) && Number.isFinite(l.fimT) ? Math.round((l.fimT - l.inicioT) / 1e3) : null;
      if (!l.dev && (duracaoS == null || duracaoS < minS)) continue;
      if (!porDia.has(q.dia)) porDia.set(q.dia, { dia: q.dia, diaRotulo: q.diaRotulo, sessoes: [] });
      porDia.get(q.dia).sessoes.push({ id, hora: q.hora, duracaoS, nGps: l.nGps != null ? l.nGps : null, dev: !!l.dev });
    }
    const dias = Array.from(porDia.values()).sort((a, b) => a.dia < b.dia ? 1 : -1);
    for (const d of dias) d.sessoes.sort((a, b) => a.id < b.id ? -1 : 1);
    return dias;
  }
  function stintsDaSessao(indice) {
    const voltas = indice && indice.voltas || [];
    const stints = [];
    let cur = null;
    voltas.forEach((v, j) => {
      const ant = j > 0 ? voltas[j - 1] : null;
      const abre = !cur || ant && ant.descarte === "parada" || v.descarte === "aquecimento" && cur.voltas.length > 0;
      if (abre) {
        cur = { k: stints.length + 1, inicioT: v.inicioT, fimT: v.fimT, voltas: [], validas: 0, tempoS: 0, temParada: false };
        stints.push(cur);
      }
      cur.voltas.push(v.n);
      cur.fimT = v.fimT;
      if (!v.descarte) cur.validas++;
      if (v.descarte === "parada") cur.temParada = true;
      if (v.tempoS != null) cur.tempoS = r314(cur.tempoS + v.tempoS);
    });
    return stints;
  }
  function trechosDaVolta(volta) {
    return (volta && volta.trechos || []).map((tr) => ({
      i: tr.i,
      nome: tr.nome,
      tempoS: Number.isFinite(tr.inicioT) && Number.isFinite(tr.fimT) ? r314((tr.fimT - tr.inicioT) / 1e3) : null
    }));
  }
  function tipoDaComparacao(principal) {
    if (!principal) return null;
    if (principal.tipo === "stint" || principal.tipo === "volta") return "volta";
    if (principal.tipo === "trecho") return "trecho";
    return null;
  }
  function comparacaoAceita(principal, comp) {
    const tipo = tipoDaComparacao(principal);
    if (!tipo) return { ok: false, motivo: "escolha primeiro o que vai tocar" };
    if (!comp || !comp.sessao || !Number.isFinite(comp.volta)) return { ok: false, motivo: "escolha uma volta para comparar" };
    if (tipo === "volta") {
      if (comp.trecho != null) return { ok: false, motivo: "stint ou volta se comparam com uma volta inteira" };
      if (principal.tipo === "volta" && comp.sessao === principal.sessao && comp.volta === principal.volta) return { ok: false, motivo: "é a mesma volta" };
      return { ok: true, motivo: null };
    }
    if (comp.trecho == null) return { ok: false, motivo: "trecho se compara com o mesmo trecho de outra volta" };
    if (comp.trecho !== principal.trecho || principal.trechoNome && comp.trechoNome && comp.trechoNome !== principal.trechoNome)
      return { ok: false, motivo: "tem que ser o mesmo trecho (" + (principal.trechoNome || "trecho " + principal.trecho) + ")" };
    if (comp.sessao === principal.sessao && comp.volta === principal.volta) return { ok: false, motivo: "é a mesma passagem" };
    return { ok: true, motivo: null };
  }
  function melhorVoltaDoIndice(indice) {
    let melhor = null;
    for (const v of indice && indice.voltas || []) if (!v.descarte && v.tempoS != null && (!melhor || v.tempoS < melhor.tempoS)) melhor = v;
    return melhor ? melhor.n : null;
  }
  function linhasDaComparacao(principal, sessaoComp, indiceComp) {
    const tipo = tipoDaComparacao(principal);
    const linhas = (indiceComp && indiceComp.voltas || []).map((v) => {
      let trecho = null, comp = { sessao: sessaoComp, volta: v.n, trecho: null };
      if (tipo === "trecho") {
        trecho = trechosDaVolta(v).find((x) => x.i === principal.trecho) || null;
        comp = { sessao: sessaoComp, volta: v.n, trecho: principal.trecho, trechoNome: trecho ? trecho.nome : null };
      }
      const j = tipo === "trecho" && !trecho ? { ok: false, motivo: "esta volta não tem o trecho" } : comparacaoAceita(principal, comp);
      return { n: v.n, tempoS: v.tempoS, descarte: v.descarte || null, trecho, comp, ok: j.ok, motivo: j.motivo, melhor: false };
    });
    let m = null;
    for (const l of linhas) {
      const x = tipo === "trecho" ? l.trecho && l.trecho.tempoS : l.tempoS;
      if (l.ok && !l.descarte && x != null && (!m || x < m.x)) m = { l, x };
    }
    if (m) m.l.melhor = true;
    return linhas;
  }
  function ajustarComparacao(principal, comp, indiceComp) {
    if (!comp || !tipoDaComparacao(principal)) return null;
    let c;
    if (tipoDaComparacao(principal) === "volta") c = { sessao: comp.sessao, volta: comp.volta, trecho: null };
    else {
      const v = (indiceComp && indiceComp.voltas || []).find((x) => x.n === comp.volta);
      const tr = v ? trechosDaVolta(v).find((x) => x.i === principal.trecho) : null;
      if (!tr) return null;
      c = { sessao: comp.sessao, volta: comp.volta, trecho: principal.trecho, trechoNome: tr.nome };
    }
    return comparacaoAceita(principal, c).ok ? c : null;
  }

  // web/command-box/cerebro/barra-freada.js
  var ESCALA_BARRA_M = 300;
  var PONTOS_TRILHA_BARRA = 40;
  var APICE_PERTO_U = 10;
  var APICE_PASSOU_M = 10;
  var r116 = (x) => Math.round(x * 10) / 10;
  var r28 = (x) => Math.round(x * 100) / 100;
  function apiceDaPassagem(pts, dEnt, apice) {
    if (!apice || typeof apice.x !== "number") return null;
    let best = null, bestD2 = Infinity;
    for (const q of pts) {
      if (q.x == null || q.y == null) continue;
      const d2 = (q.x - apice.x) ** 2 + (q.y - apice.y) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        best = q;
      }
    }
    if (!best || Math.sqrt(bestD2) > APICE_PERTO_U) return null;
    const ultimo = pts[pts.length - 1];
    return ultimo.d - best.d >= APICE_PASSOU_M ? r116(best.d - dEnt) : null;
  }
  function medir(perfil, tr, n, { aoVivo = false, apiceReserva = null } = {}) {
    const base = { volta: n, aoVivo };
    const rc = perfil ? recorte(perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
    if (!rc) return { ...base, ok: false, motivo: aoVivo ? "carro ainda não entrou na curva" : "volta sem pontos nesta curva" };
    const f = medirFrenagem(rc.pts, rc.dEnt);
    if (!f.ok) return { ...base, ok: false, motivo: f.motivo };
    const proprio = apiceDaPassagem(rc.pts, rc.dEnt, tr.apice);
    const apiceM = proprio != null ? proprio : apiceReserva;
    const comG = rc.pts.filter((q) => q.gl != null);
    const ultimo = comG[comG.length - 1];
    if (!f.freou) {
      return {
        ...base,
        ok: true,
        freou: false,
        apiceM,
        apiceDaVolta: proprio != null,
        kmhMin: f.kmhMin != null ? Math.round(f.kmhMin) : null,
        freando: false
      };
    }
    const pisouM = f.inicioFreadaM;
    const soltouM = f.soltouM != null ? f.soltouM : f.minimaM;
    const freando = aoVivo && ultimo && ultimo.gl <= SOLTOU_G && ultimo.d - rc.dEnt >= pisouM;
    const qIni = comG.find((q) => q.d - rc.dEnt >= pisouM - 0.05) || null;
    const naFreada = comG.filter((q) => q.d - rc.dEnt >= pisouM - 0.05 && q.d - rc.dEnt <= soltouM + 0.05);
    const passo = Math.max(1, Math.ceil(naFreada.length / PONTOS_TRILHA_BARRA));
    const antes = (m) => apiceM != null ? r116(apiceM - m) : null;
    const trilha = apiceM == null ? [] : naFreada.filter((q, k) => k % passo === 0 || k === naFreada.length - 1).map((q) => ({ a: r116(apiceM - (q.d - rc.dEnt)), g: r28(q.gl) }));
    return {
      ...base,
      ok: true,
      freou: true,
      freando,
      apiceM,
      apiceDaVolta: proprio != null,
      pisouAntesM: antes(pisouM),
      // «freou a N m do ápice»
      soltouAntesM: antes(soltouM),
      // onde tirou o pé (> −0,1 G); negativo = soltou depois do ápice
      distanciaM: r116(soltouM - pisouM),
      // tamanho da freada
      kmhPisou: qIni && qIni.kmh != null ? Math.round(qIni.kmh) : null,
      // velocidade quando pisou
      kmhMin: f.kmhMin != null ? Math.round(f.kmhMin) : null,
      picoG: f.picoFreioG,
      trilha
    };
  }
  function curvaEmFoco(s, lista) {
    const at = s.voltaAtual;
    const iAgora = at && typeof at.trechoAtual === "number" ? at.trechoAtual - 1 : null;
    if (iAgora != null && lista[iAgora]) {
      for (let i = iAgora; i >= 0; i--) if (lista[i].tipo === "curva") return { idx: i, fonte: "atual", emCurso: i === iAgora };
    }
    for (let i = lista.length - 1; i >= 0; i--) if (lista[i].tipo === "curva") return { idx: i, fonte: "ultima", emCurso: false };
    return null;
  }
  function barraDaFreada(s) {
    const vazio = (motivo) => ({
      ok: false,
      motivo,
      escalaM: ESCALA_BARRA_M,
      freioG: FREIO_G,
      curva: null,
      emCurso: false,
      agora: null,
      melhor: null,
      dif: null
    });
    if (!s) return vazio("aguardando o cérebro");
    const lista = s.trechos && s.trechos.lista || [];
    if (!lista.some((t) => t.tipo === "curva")) return vazio("pista sem curvas cadastradas");
    const foco = curvaEmFoco(s, lista);
    if (!foco) return vazio("pista sem curvas cadastradas");
    const tr = lista[foco.idx];
    const voltas = Array.isArray(s.voltas) ? s.voltas : [];
    const ref = s.referencia && Array.isArray(s.referencia.trechos) ? s.referencia.trechos[foco.idx] : null;
    const vRef = ref ? voltas.find((v) => v.n === ref.n) : null;
    const melhor = vRef && vRef.perfil ? medir(vRef.perfil, tr, vRef.n) : null;
    if (melhor) melhor.tempoS = ref.tempoS;
    let agora = null;
    const apiceReserva = melhor && melhor.apiceM != null ? melhor.apiceM : null;
    if (foco.fonte === "atual" && Array.isArray(s.perfilAtual)) {
      agora = medir(s.perfilAtual, tr, s.voltaAtual ? s.voltaAtual.n : null, { aoVivo: foco.emCurso, apiceReserva });
    } else if (voltas.length && voltas[voltas.length - 1].perfil) {
      const u = voltas[voltas.length - 1];
      agora = medir(u.perfil, tr, u.n, { apiceReserva });
    }
    const dif = agora && melhor && agora.freou && melhor.freou && agora.pisouAntesM != null && melhor.pisouAntesM != null ? {
      pisouM: r116(agora.pisouAntesM - melhor.pisouAntesM),
      // > 0 = pisou mais cedo que na melhor
      distanciaM: agora.freando ? null : r116(agora.distanciaM - melhor.distanciaM),
      kmh: agora.kmhPisou != null && melhor.kmhPisou != null ? agora.kmhPisou - melhor.kmhPisou : null
    } : null;
    return {
      ok: true,
      motivo: null,
      escalaM: ESCALA_BARRA_M,
      freioG: FREIO_G,
      curva: { i: tr.i, nome: tr.nome },
      emCurso: foco.emCurso,
      agora,
      melhor: melhor || null,
      semMelhor: melhor ? null : "sem volta válida nesta curva ainda",
      dif
    };
  }

  // web/cockpit/catalogo-treinos.js
  var TREINOS = Object.freeze([
    {
      id: "trail-braking",
      rotulo: "Trail braking",
      grupo: "tecnica",
      etiqueta: "proxy",
      selo: "TREINO · TRAIL BRAKING",
      capitulos: [4, 5],
      subsFoco: ["freio"],
      usaVmin: true,
      mensagens: ["FREOU_CEDO", "FREOU_TARDE"],
      brief: {
        oQueE: "Soltar o freio aos poucos curva adentro, arrastando um resto de pressão até perto do ápice: peso na frente pra virar, traseira leve pra rotacionar. No nosso carro de tração dianteira é quase obrigatório — é a arma número 1 contra sair de frente.",
        oQueMede: [
          "Ponto de freada em metros desde a linha de entrada (por GPS, em cada trecho)",
          "Velocidade mínima do trecho e ONDE ela acontece (trail bom empurra a velocidade mínima pra perto do ápice)"
        ],
        comoAparece: "Antes do trecho: FREIA DEPOIS / FREIA ANTES / FREIA MENOS, com a marca vermelha (onde você agiu) e a verde (onde a melhor passagem age). Depois do trecho: FREOU CEDO / FREOU TARDE.",
        ressalva: "Medição por aproximação: ainda não há sensor de pedal no carro, então a IA enxerga o EFEITO do seu trail (ponto de freada + velocidade mínima), não a pressão do seu pé. O treino pleno chega com o sensor de pressão de freio."
      }
    },
    {
      id: "entrada",
      rotulo: "Entrada",
      grupo: "ponto",
      etiqueta: "pleno",
      selo: "TREINO · ENTRADA",
      capitulos: [1, 2],
      subsFoco: ["entrada"],
      usaVmin: false,
      mensagens: ["PISOU_POUCO"],
      brief: {
        oQueE: "Chegar na linha de entrada do trecho com a velocidade da melhor passagem — sem desistir antes da hora. A entrada é onde se carrega a velocidade que a reta inteira construiu.",
        oQueMede: [
          "Velocidade ao cruzar a linha de entrada, comparada à melhor passagem histórica do carro",
          "Tempo perdido no pedaço entrada → ponto de freada"
        ],
        comoAparece: "Depois do trecho: PISOU POUCO quando a entrada custou tempo. Antes do trecho: orientação de frenagem (FREIA DEPOIS) quando o hábito é desistir cedo.",
        ressalva: null
      }
    },
    {
      id: "frenagem",
      rotulo: "Ponto de frenagem",
      grupo: "ponto",
      etiqueta: "pleno",
      selo: "TREINO · FRENAGEM",
      capitulos: [3],
      subsFoco: ["freio"],
      usaVmin: false,
      mensagens: ["FREOU_CEDO", "FREOU_TARDE"],
      brief: {
        oQueE: "Frear forte, em linha reta, no ponto mais tardio que ainda deixa a curva acontecer. É o exercício de atraso progressivo do manual: aproximar seu ponto de freada do ponto da melhor passagem, em degraus.",
        oQueMede: [
          "Ponto de freada em metros desde a linha de entrada (medido de verdade, por GPS, a cada passagem)",
          "Tempo perdido no pedaço ponto de freada → ápice"
        ],
        comoAparece: "Antes do trecho: FREIA DEPOIS +X m (degrau digerível: ~30% do caminho até a melhor, no máximo +4 m por vez). Depois do trecho: FREOU CEDO / FREOU TARDE.",
        ressalva: null
      }
    },
    {
      id: "vmin",
      rotulo: "Velocidade mínima",
      grupo: "ponto",
      etiqueta: "pleno",
      selo: "TREINO · VEL. MÍNIMA",
      capitulos: [1, 2],
      subsFoco: ["freio", "apice"],
      usaVmin: true,
      mensagens: ["FREOU_CEDO", "FREOU_TARDE"],
      brief: {
        oQueE: "Carregar mais velocidade pelo miolo da curva: a velocidade mínima (Vmin) é o quanto de velocidade sobrou depois de todo o trabalho de freio e volante. Vmin baixa demais = tirou velocidade que a curva aceitava.",
        oQueMede: [
          "Velocidade mínima da passagem em cada trecho (derivada do GPS), comparada à da melhor passagem",
          "Tempo perdido nos pedaços freio → ápice"
        ],
        comoAparece: "Antes do trecho: FREIA MENOS quando sua velocidade mínima está abaixo da melhor passagem (mesmo ponto de freada, menos pressão). Depois do trecho: FREOU CEDO / FREOU TARDE.",
        ressalva: null
      }
    },
    {
      id: "apice",
      rotulo: "Ápice",
      grupo: "ponto",
      etiqueta: "pleno",
      selo: "TREINO · ÁPICE",
      capitulos: [8, 9],
      subsFoco: ["apice"],
      usaVmin: false,
      mensagens: ["VIROU_POUCO", "VIROU_MUITO", "VIROU_TARDE", "VIROU_CEDO"],
      brief: {
        oQueE: "Passar no ponto mais interno que a curva permite, com o carro já apontado pra saída. Quem chega no ápice ainda virando não consegue acelerar; quem chega apontado acelera antes de todo mundo.",
        oQueMede: [
          "Distância real entre a sua passagem e o ápice de referência (metros, a cada passagem)",
          "Tempo perdido no miolo da curva"
        ],
        comoAparece: "Antes do trecho: FECHA A CURVA com a distância real do ápice e a bolinha verde no alvo. Depois do trecho: VIROU POUCO / MUITO / CEDO / TARDE.",
        ressalva: null
      }
    },
    {
      id: "pace",
      rotulo: "Início de aceleração",
      grupo: "ponto",
      etiqueta: "pleno",
      selo: "TREINO · ACELERAÇÃO",
      capitulos: [12, 13],
      subsFoco: ["saida"],
      usaVmin: false,
      mensagens: ["ACELEROU_TARDE"],
      brief: {
        oQueE: "Antecipar o ponto onde você abre o acelerador de vez (o PAce) — primeiro desvira, depois pisa, e pisa UMA vez só. Acelerar cedo com o volante torto suja o pneu da frente; acelerar tarde joga a reta fora.",
        oQueMede: [
          "Tempo perdido do ápice até a linha de saída (a fase de aceleração), comparado à melhor passagem",
          "Velocidade ao cruzar a linha de saída"
        ],
        comoAparece: "Antes do trecho: ACELERA ANTES (sem número — o registro fino do seu ponto de aceleração pelo acelerador do motor entra na frente seguinte). Depois do trecho: ACELEROU TARDE.",
        ressalva: null
      }
    },
    {
      id: "saida",
      rotulo: "Saída",
      grupo: "ponto",
      etiqueta: "pleno",
      selo: "TREINO · SAÍDA",
      capitulos: [13],
      subsFoco: ["saida"],
      usaVmin: false,
      mensagens: ["ACELEROU_TARDE", "PISOU_POUCO"],
      brief: {
        oQueE: "Cruzar a linha de saída com a maior velocidade que o trecho entrega — porque essa velocidade viaja a reta inteira junto com você. A saída se ganha com disciplina de acelerador, não com coragem.",
        oQueMede: [
          "Velocidade ao cruzar a linha de saída, comparada à melhor passagem histórica",
          "Tempo perdido na fase de aceleração (ápice → saída)"
        ],
        comoAparece: "Antes do trecho: ACELERA ANTES. Depois do trecho: ACELEROU TARDE / PISOU POUCO.",
        ressalva: null
      }
    }
  ]);
  var MENSAGENS_SEMPRE = Object.freeze([
    "RECORDE",
    "MANTEVE_LINHA",
    "MELHOR_STINT",
    "BUSCAR_LIMITE",
    "REGISTRANDO"
  ]);

  // web/cockpit/cockpit-state.js
  var TrechoStatus = Object.freeze({
    NEUTRO: "neutro",
    RECORDE_STINT: "recorde-stint",
    MELHOR_HISTORICO: "melhor-historico",
    PIOR_STINT: "pior-stint"
  });
  var ShiftMode = Object.freeze({
    OFF: "off",
    LIT: "lit",
    // 0..8 — value de level decide quantos pares laterais acendem
    FIRE: "fire",
    // strobe de troca
    OVERREV: "overrev"
    // erro: além do limite
  });
  var ShiftFire = Object.freeze({
    IDLE: "idle",
    ACTIVE: "active"
  });
  var MsgState = Object.freeze({
    OCULTA: "oculta",
    ATIVA: "ativa"
  });
  var MsgTipo = Object.freeze({
    COMUNICACAO: "comunicacao",
    GRAVE: "grave"
  });
  var Tone = Object.freeze({
    NEUTRO: "neutro",
    BOM: "bom",
    ERRO: "erro"
  });
  var ApexEstado = Object.freeze({
    PENDENTE: "pendente",
    // ainda sem dado real — desenha neutro/cinza
    OK_MELHOR: "ok-melhor",
    OK_PIOR: "ok-pior"
  });
  var AprendizadoStatus = Object.freeze({
    INATIVO: "inativo",
    // não há combinação ativa (stint não configurado)
    APRENDENDO: "aprendendo",
    // 0-33% — só regras-semente, ainda sem dados reais
    PARCIAL: "parcial",
    // 33-66% — começou a aprender mas confiança baixa
    CALIBRADO: "calibrado"
    // 66-100% — sistema confiante na decisão
  });

  // web/cockpit/mensagens-pedagogicas.js
  var PEDAGOGICA = Object.freeze({
    FREOU_CEDO: { codigo: "01", texto: "FREOU CEDO", controle: "Freio" },
    FREOU_TARDE: { codigo: "02", texto: "FREOU TARDE", controle: "Freio" },
    VIROU_POUCO: { codigo: "03", texto: "VIROU POUCO", controle: "Volante" },
    VIROU_MUITO: { codigo: "04", texto: "VIROU MUITO", controle: "Volante" },
    ACELEROU_TARDE: { codigo: "05", texto: "ACELEROU TARDE", controle: "Acelerador" },
    VIROU_TARDE: { codigo: "06", texto: "VIROU TARDE", controle: "Volante" },
    VIROU_CEDO: { codigo: "07", texto: "VIROU CEDO", controle: "Volante" },
    PISOU_POUCO: { codigo: "08", texto: "PISOU POUCO", controle: "Acelerador" },
    RECORDE: { codigo: "09", texto: "RECORDE", controle: "Resultado" },
    MANTEVE_LINHA: { codigo: "10", texto: "MANTEVE LINHA", controle: "Resultado" },
    MELHOR_STINT: { codigo: "11", texto: "MELHOR STINT", controle: "Resultado" },
    BUSCAR_LIMITE: { codigo: "12", texto: "BUSCAR LIMITE", controle: "Sugestão" },
    REGISTRANDO: { codigo: "13", texto: "REGISTRANDO", controle: "Sistema" }
  });

  // web/cockpit/treino-stint.js
  init_supabase_config();
  var NUVEM_URL_DEFAULT = SUPABASE_URL;
  var NUVEM_ANON_DEFAULT = SUPABASE_ANON_KEY;
  async function lerUltimoPlanoStint({ carroId, fetchFn, url, anonKey, agoraIso } = {}) {
    if (!carroId) return null;
    const f = fetchFn ?? (typeof fetch !== "undefined" ? fetch : null);
    if (!f) return null;
    try {
      const base = url ?? NUVEM_URL_DEFAULT;
      const key = anonKey ?? NUVEM_ANON_DEFAULT;
      const resp = await f(
        `${base}/rest/v1/envelopes_seguranca_stint?carro_id=eq.${encodeURIComponent(carroId)}&order=created_at.desc&limit=1`,
        { headers: { "apikey": key, "Authorization": `Bearer ${key}` } }
      );
      if (!resp.ok) return null;
      const rows = await resp.json();
      const envelope = Array.isArray(rows) ? rows[0] : null;
      if (!envelope || !envelope.plano_stint) return { plano: null };
      const diaSP = (iso) => {
        try {
          const d = new Date(iso);
          if (Number.isNaN(d.getTime())) return null;
          return d.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
        } catch {
          return null;
        }
      };
      const dia = diaSP(envelope.created_at ?? envelope.plano_stint.aprovadoEm);
      const hoje = diaSP(agoraIso ?? (/* @__PURE__ */ new Date()).toISOString());
      return { plano: envelope.plano_stint, dia, deHoje: !!dia && dia === hoje };
    } catch {
      return null;
    }
  }

  // web/cockpit/historico-velocidades.js
  init_supabase_config();
  async function lerHistoricoVelocidades({ carroId, fetchFn, url, anonKey } = {}) {
    if (!carroId) return null;
    const f = fetchFn ?? (typeof fetch !== "undefined" ? fetch : null);
    if (!f) return null;
    try {
      const base = url ?? SUPABASE_URL;
      const key = anonKey ?? SUPABASE_ANON_KEY;
      const headers = { "apikey": key, "Authorization": `Bearer ${key}` };
      const id = encodeURIComponent(carroId);
      let regulagem = null;
      const rr = await f(`${base}/rest/v1/rpc/regulagem_vigente?p_carro=${id}`, { headers });
      if (rr.ok) {
        const linhas = await rr.json();
        const l = Array.isArray(linhas) ? linhas[0] : null;
        if (l && l.desde) regulagem = { id: l.configuracao_id || null, nome: l.nome || null, desde: l.desde };
      } else if (rr.status !== 404) {
        return null;
      }
      const desde = regulagem ? `&inicio_at=gte.${encodeURIComponent(regulagem.desde)}` : "";
      const rv = await f(`${base}/rest/v1/volta_sozinha?carro_id=eq.${id}${desde}&select=gravacao,inicio_at,trechosNomes:pacote->trechosNomes,voltas:pacote->voltas&order=inicio_at.desc`, { headers });
      if (!rv.ok) return null;
      const gravs = await rv.json();
      if (!Array.isArray(gravs)) return null;
      const voltas = [], pacotes = [];
      for (const g of gravs) {
        pacotes.push({
          gravacao: g.gravacao,
          trechosNomes: Array.isArray(g.trechosNomes) ? g.trechosNomes : [],
          voltas: (Array.isArray(g.voltas) ? g.voltas : []).map((v) => ({
            n: v.n ?? null,
            inicioT: v.inicioT ?? null,
            tempoS: v.tempoS ?? null,
            descarte: v.descarte || null,
            entradaBox: !!v.entradaBox,
            trechos: Array.isArray(v.trechos) ? v.trechos.map((t) => ({ tempoS: t && t.tempoS != null ? t.tempoS : null })) : null
          }))
        });
        for (const v of Array.isArray(g.voltas) ? g.voltas : []) {
          voltas.push({
            gravacao: g.gravacao,
            n: v.n ?? null,
            tempoS: v.tempoS ?? null,
            kmhMax: v.kmhMax ?? null,
            kmhMin: v.kmhMin ?? null,
            descarte: v.descarte || null
          });
        }
      }
      return { regulagem, voltas, gravacoes: gravs.length, pacotes };
    } catch {
      return null;
    }
  }

  // ios/p1fast-tv/tools/entrada-cerebro.js
  init_supabase_config();

  // web/command-box/video-tv.js
  var RENOVAR_SALA_MS = 30 * 60 * 1e3;
  var SEM_QUADRO_MS = 3e3;
  var ESPERA_MIN_MS = 3e3;
  var ESPERA_MAX_MS = 6e4;
  function idadeTexto(ms) {
    const s = Math.max(0, Math.floor(ms / 1e3));
    return s < 60 ? s + " s" : Math.floor(s / 60) + " min";
  }
  function estadoVideo2({ fase, ultimoQuadroEm, agora }) {
    const idade = ultimoQuadroEm == null ? null : agora - ultimoQuadroEm;
    if (fase === "sala" && idade != null && idade <= SEM_QUADRO_MS) return { codigo: "ao-vivo", texto: "CÂMERA AO VIVO" };
    const extra = fase === "sem-ponte" ? " · religando" : fase === "conectando" ? " · conectando" : "";
    if (idade != null) return { codigo: "sem-video", texto: "SEM VÍDEO HÁ " + idadeTexto(idade) + extra };
    if (fase === "sala") return { codigo: "aguardando", texto: "AGUARDANDO A CÂMERA DO CARRO" };
    if (fase === "sem-ponte") return { codigo: "sem-ponte", texto: "SEM CONEXÃO COM A SALA DE VÍDEO · tentando de novo" };
    return { codigo: "conectando", texto: "CONECTANDO AO VÍDEO…" };
  }
  function proximaEspera(ms) {
    return Math.min(Math.max(ms, ESPERA_MIN_MS) * 2, ESPERA_MAX_MS);
  }

  // ios/p1fast-tv/tools/replay-do-app.js
  init_arquivo_sessoes();

  // web/command-box/cerebro/cerebro-replay.js
  var VELOCIDADES = [0.25, 0.5, 1, 2, 4, 8];
  var PULO_MS = 5e3;
  var VOLTA_DO_INICIO_MS = 2e3;
  var SEGUE_VIDEO_MS = 1500;
  var MOVIMENTO_KMH = 10;
  var ANTES_DO_MOVIMENTO_MS = 5e3;
  function tDe(p) {
    return typeof p.tWall === "number" ? p.tWall : typeof p.t === "number" ? p.t : null;
  }
  function indexarSessao(pontos, criarCerebro) {
    const c = criarCerebro();
    let tMov = null;
    for (const p of pontos) {
      c.feedGps(p);
      if (tMov == null && typeof p.kmh === "number" && p.kmh >= MOVIMENTO_KMH) tMov = tDe(p);
    }
    const t0 = pontos.length ? tDe(pontos[0]) : null, tFim = pontos.length ? tDe(pontos[pontos.length - 1]) : null;
    const s = tFim != null ? c.snapshot(tFim + SEM_DADO_MS + 1) : null;
    const lista = s && s.trechos && s.trechos.lista || [];
    const voltas = (s && s.voltas || []).filter((v) => v.inicioT != null && v.fimT != null).map((v) => ({
      n: v.n,
      inicioT: v.inicioT,
      fimT: v.fimT,
      tempoS: v.tempoS,
      descarte: v.descarte || null,
      trechos: (v.trechos || []).map((tr, i) => ({ i: i + 1, nome: lista[i] ? lista[i].nome : "trecho " + (i + 1), inicioT: tr.inicioT, fimT: tr.fimT }))
    }));
    const ix = { t0, tFim, tMovimento: tMov, voltas };
    Object.defineProperty(ix, "sessaoInteira", { value: s ? { cerebro: c, snap: s } : null, enumerable: false });
    return ix;
  }
  function sessaoInteiraDoIndice(indice, pontos, criarCerebro) {
    if (indice && indice.sessaoInteira) return indice.sessaoInteira;
    if (!pontos || !pontos.length || !criarCerebro) return null;
    const novo2 = indexarSessao(pontos, criarCerebro).sessaoInteira;
    if (indice && Object.isExtensible(indice)) Object.defineProperty(indice, "sessaoInteira", { value: novo2, enumerable: false });
    return novo2;
  }
  function criarReplay(o) {
    const pts = o.pontos || [];
    const criar = o.criarCerebro;
    const relogioCpu = o.relogioCpu || (() => globalThis.performance ? globalThis.performance.now() : Date.now());
    const orcamentoMs = o.orcamentoMs != null ? o.orcamentoMs : 12;
    const indice = o.indice || indexarSessao(pts, criar);
    const videos = (o.videos || []).slice().sort((a, b) => a.inicioT - b.inicioT);
    const duracaoVideo = /* @__PURE__ */ new Map();
    for (const v of videos) if (v.duracaoS) duracaoVideo.set(v.nome, v.duracaoS);
    const T0 = indice.t0, TFIM = indice.tFim;
    const novo2 = () => ({ c: criar(), i: 0, tFed: -Infinity });
    let exibido = novo2(), construindo = null, reserva = null;
    const tInicio = T0 != null ? Math.max(T0, (indice.tMovimento != null ? indice.tMovimento : T0) - ANTES_DO_MOVIMENTO_MS) : null;
    let t = tInicio, tExibido = T0, emDia = false;
    let tocando = false, vel = 2, fim = false, ajusteMs = o.ajusteMs || 0;
    let loop = null, marcaA = null;
    const clamp = (x) => Math.min(TFIM, Math.max(T0, x));
    function idxDepois(x) {
      let lo = 0, hi = pts.length;
      while (lo < hi) {
        const m = lo + hi >> 1;
        if (tDe(pts[m]) <= x) lo = m + 1;
        else hi = m;
      }
      return lo;
    }
    function alimentar(b, alvo, prazo) {
      let n = 0;
      while (b.i < pts.length && tDe(pts[b.i]) <= alvo) {
        const p = pts[b.i++];
        b.c.feedGps(p);
        b.tFed = tDe(p);
        if (++n % 200 === 0 && relogioCpu() > prazo) break;
      }
      if (b.i >= pts.length && !b.fimVisto && TFIM != null) {
        b.fimVisto = true;
        b.c.snapshot(TFIM + SEM_DADO_MS + 1);
      }
      return b.i >= pts.length || tDe(pts[b.i]) > alvo;
    }
    function voltaEm(x) {
      return indice.voltas.find((v) => x >= v.inicioT && x < v.fimT) || null;
    }
    function trechoEm(x) {
      const v = voltaEm(x);
      return v ? v.trechos.find((tr) => x >= tr.inicioT && x < tr.fimT) || null : null;
    }
    function irPara(alvo) {
      if (t == null) return;
      alvo = clamp(alvo);
      fim = false;
      if (construindo && construindo.tFed <= alvo) {
        t = alvo;
        return;
      }
      if (alvo >= exibido.tFed) {
        construindo = null;
        t = alvo;
        emDia = false;
        return;
      }
      if (reserva && reserva.tFed <= alvo) {
        construindo = reserva;
        reserva = null;
      } else construindo = novo2();
      t = alvo;
    }
    function irParaPedido(alvo) {
      if (loop && t != null && (clamp(alvo) < loop.a || clamp(alvo) >= loop.b)) {
        loop = null;
        reserva = null;
      }
      irPara(alvo);
    }
    function videoEm(x) {
      let f = null;
      for (const v of videos) {
        if (v.inicioT <= x + ajusteMs) f = v;
        else break;
      }
      if (!f) return null;
      const seg = (x + ajusteMs - f.inicioT) / 1e3;
      const dur = duracaoVideo.get(f.nome);
      if (dur != null && seg > dur) return null;
      return { nome: f.nome, segundos: Math.round(seg * 1e3) / 1e3, url: f.url || null };
    }
    function definirLoop(a, b, tipo, rotulo) {
      loop = { a, b, tipo, rotulo };
      marcaA = null;
      reserva = null;
      if (t < a || t >= b) irPara(a);
    }
    const api = {
      indice,
      cerebro: () => exibido.c,
      /** A sessão INTEIRA já processada ({ cerebro, snap }), independente do instante do replay — para as análises
       *  (Frenagem por trecho) que olham a sessão toda e não devem esperar a volta fechar no relógio do replay (09/11). */
      sessaoInteira: () => sessaoInteiraDoIndice(indice, pts, criar),
      /** "agora" para cerebro().snapshot(): t quando a tela está em dia; durante a reconstrução, o quadro anterior. */
      tCerebro: () => tExibido,
      estado() {
        const v = voltaEm(t), tr = trechoEm(t);
        return {
          t,
          t0: T0,
          tFim: TFIM,
          tocando,
          velocidade: vel,
          fim,
          // fração já alimentada do cérebro que está alcançando t (null = em dia)
          reconstruindo: construindo ? Math.min(0.99, construindo.i / Math.max(1, idxDepois(t))) : !emDia ? Math.min(0.99, exibido.i / Math.max(1, idxDepois(t))) : null,
          volta: v ? { n: v.n, decorridoS: Math.round((t - v.inicioT) / 10) / 100, tempoS: v.tempoS } : null,
          trecho: tr ? { i: tr.i, nome: tr.nome } : null,
          loop: loop ? { ...loop } : null,
          marcaA,
          video: videoEm(t),
          temVideo: videos.length > 0,
          ajusteMs
        };
      },
      /**
       * Um quadro. dtMs = tempo real desde o passo anterior. opts.videoT = instante (tWall) que o vídeo mostra AGORA
       * (tDoVideo), ou null; opts.videoEsperando = há vídeo neste instante mas ele ainda está carregando/buscando.
       */
      passo(dtMs, opts = {}) {
        if (t == null) return api.estado();
        if (tocando && !construindo && emDia && !opts.videoEsperando) {
          const vt = opts.videoT;
          if (vt != null && Math.abs(vt - t) < SEGUE_VIDEO_MS) {
            if (vt > t) t = vt;
          } else t += Math.max(0, dtMs) * vel;
          if (loop && t >= loop.b) irPara(loop.a);
          else if (t >= TFIM) {
            t = TFIM;
            tocando = false;
            fim = true;
          }
        }
        const prazo = relogioCpu() + orcamentoMs;
        if (construindo) {
          if (alimentar(construindo, t, prazo)) {
            exibido = construindo;
            construindo = null;
            emDia = true;
            tExibido = t;
          }
        } else {
          emDia = alimentar(exibido, t, prazo);
          tExibido = emDia ? t : Math.max(T0, exibido.tFed);
        }
        if (loop && !construindo && relogioCpu() < prazo) {
          if (!reserva) reserva = novo2();
          if (reserva.tFed <= loop.a) alimentar(reserva, loop.a, prazo);
        }
        return api.estado();
      },
      tocar() {
        if (fim) irPara(loop ? loop.a : tInicio);
        tocando = true;
      },
      pausar() {
        tocando = false;
      },
      alternar() {
        if (tocando) api.pausar();
        else api.tocar();
        return tocando;
      },
      pular(deltaMs) {
        irPara(loop && t + deltaMs >= loop.b ? loop.a : t + deltaMs);
      },
      // com loop: passou do fim = começo do trecho
      irPara: irParaPedido,
      irParaVolta(n) {
        const v = indice.voltas.find((x) => x.n === n);
        if (v) irParaPedido(v.inicioT);
        return !!v;
      },
      proximaVolta() {
        const v = indice.voltas.find((x) => x.inicioT > t + 1);
        if (v) irParaPedido(v.inicioT);
        return !!v;
      },
      voltaAnterior() {
        const v = voltaEm(t);
        if (v && t - v.inicioT > VOLTA_DO_INICIO_MS) {
          irParaPedido(v.inicioT);
          return true;
        }
        const antes = indice.voltas.filter((x) => x.inicioT < (v ? v.inicioT : t) - 1);
        if (antes.length) {
          irParaPedido(antes[antes.length - 1].inicioT);
          return true;
        }
        return false;
      },
      mudarVelocidade(passos) {
        const i = VELOCIDADES.indexOf(vel);
        vel = VELOCIDADES[Math.max(0, Math.min(VELOCIDADES.length - 1, (i < 0 ? 2 : i) + passos))];
        return vel;
      },
      /** Loop da volta em que o carro está (de novo = desliga). */
      loopVolta() {
        if (loop && loop.tipo === "volta") {
          loop = null;
          reserva = null;
          return false;
        }
        const v = voltaEm(t);
        if (!v) return false;
        definirLoop(v.inicioT, v.fimT, "volta", "volta " + v.n);
        return true;
      },
      /** Loop do trecho (curva ou reta da metodologia) em que o carro está (de novo = desliga). */
      loopTrecho() {
        if (loop && loop.tipo === "trecho") {
          loop = null;
          reserva = null;
          return false;
        }
        const v = voltaEm(t), tr = trechoEm(t);
        if (!tr) return false;
        definirLoop(tr.inicioT, tr.fimT, "trecho", tr.nome + " · volta " + v.n);
        return true;
      },
      /** A–B: 1º toque marca A, 2º marca B e liga, 3º desliga. Devolve 'A' | 'AB' | null. */
      marcarAB() {
        if (loop && loop.tipo === "ab") {
          loop = null;
          reserva = null;
          return null;
        }
        if (marcaA == null || t <= marcaA + 1e3) {
          if (loop) {
            loop = null;
            reserva = null;
          }
          marcaA = t;
          return "A";
        }
        definirLoop(marcaA, t, "ab", "trecho marcado");
        return "AB";
      },
      tirarLoop() {
        loop = null;
        marcaA = null;
        reserva = null;
      },
      /** Loop de um trecho (1…N) de uma volta escolhida na janela da pesquisa (08/11). */
      loopTrechoDaVolta(n, i) {
        const v = indice.voltas.find((x) => x.n === n), tr = v && v.trechos.find((x) => x.i === i);
        if (!tr) return false;
        definirLoop(tr.inicioT, tr.fimT, "trecho", tr.nome + " · volta " + n);
        return true;
      },
      /** Loop de um stint inteiro (as voltas entre paradas no box, 08/11). */
      loopStint(k) {
        const st = stintsDaSessao(indice).find((x) => x.k === k);
        if (!st) return false;
        definirLoop(st.inicioT, st.fimT, "stint", "stint " + k + " · " + st.voltas.length + (st.voltas.length === 1 ? " volta" : " voltas"));
        return true;
      },
      ajustarSincronia(deltaMs) {
        ajusteMs += deltaMs;
        return ajusteMs;
      },
      informarDuracaoVideo(nome, segundos) {
        if (isFinite(segundos) && segundos > 0) duracaoVideo.set(nome, segundos);
      },
      /** Instante (tWall) que o vídeo mostra no segundo s do arquivo nome. */
      tDoVideo(nome, s) {
        const f = videos.find((v) => v.nome === nome);
        return f ? f.inicioT + s * 1e3 - ajusteMs : null;
      }
    };
    if (o.volta != null && o.trecho != null && api.loopTrechoDaVolta(o.volta, o.trecho)) {
    } else if (o.volta != null && api.irParaVolta(o.volta)) api.loopVolta();
    else if (o.stint != null && api.loopStint(o.stint)) {
    } else if (t != null) irPara(t);
    return api;
  }

  // web/command-box/cerebro/comparacao-replay.js
  var r315 = (x) => Math.round(x * 1e3) / 1e3;
  function tDe2(p) {
    return typeof p.tWall === "number" ? p.tWall : typeof p.t === "number" ? p.t : null;
  }
  function voltaDaGravacao(pontos, criarCerebro, n) {
    if (!pontos || !pontos.length) return null;
    const c = criarCerebro();
    for (const p of pontos) c.feedGps(p);
    const s = c.snapshot(tDe2(pontos[pontos.length - 1]) + SEM_DADO_MS + 1);
    return (s && s.voltas || []).find((v) => v.n === n) || null;
  }
  function aplicarComparacao(s, comp) {
    if (!s || !comp || !comp.volta) return s;
    const v = comp.volta, ref0 = s.referencia || {}, tr0 = s.trechos || {}, val0 = tr0.validas || {};
    const lista = tr0.lista || [];
    const externa = !comp.mesmaSessao;
    const marca = { tipo: comp.trecho != null ? "trecho" : "volta", n: v.n, rotulo: comp.rotulo || "V" + v.n, externa };
    if (comp.trecho != null) {
      const i = comp.trecho - 1, tv = v.trechos && v.trechos[i];
      if (!tv || tv.tempoS == null) return s;
      const trechosRef2 = (ref0.trechos || lista.map(() => null)).slice();
      trechosRef2[i] = { n: v.n, tempoS: tv.tempoS, volta: v, externa };
      const melhoresS2 = (tr0.melhoresS || lista.map(() => null)).slice();
      melhoresS2[i] = tv.tempoS;
      const perdas2 = perdasDaUltima(val0.ultimaTrechos, melhoresS2, lista);
      marca.trecho = comp.trecho;
      marca.nome = lista[i] ? lista[i].nome : "trecho " + comp.trecho;
      marca.tempoS = tv.tempoS;
      return {
        ...s,
        comparacao: marca,
        referencia: { ...ref0, trechos: trechosRef2, comparacao: marca },
        trechos: { ...tr0, melhoresS: melhoresS2, perdasUltima: perdas2, validas: { ...val0, melhoresS: melhoresS2, perdasUltima: perdas2 } }
      };
    }
    const trechosRef = lista.map((_, i) => {
      const tv = v.trechos && v.trechos[i];
      return tv && tv.tempoS != null ? { n: v.n, tempoS: tv.tempoS, volta: v, externa } : null;
    });
    const melhoresS = trechosRef.map((r) => r ? r.tempoS : null);
    const idealS = lista.length && melhoresS.every((x) => x != null) ? r315(melhoresS.reduce((a, b) => a + b, 0)) : v.tempoS;
    const ultimaValida = s.ultimaValidaN != null ? (s.voltas || []).find((x) => x.n === s.ultimaValidaN) : null;
    const perdas = perdasDaUltima(val0.ultimaTrechos, melhoresS, lista);
    marca.tempoS = v.tempoS;
    return {
      ...s,
      comparacao: marca,
      // volta de OUTRA sessão: n null na melhorVolta (o número não marca como «melhor» uma volta desta sessão)
      melhorVolta: { n: externa ? null : v.n, tempoS: v.tempoS, externa, rotulo: marca.rotulo },
      deltaUltimaS: ultimaValida ? r315(ultimaValida.tempoS - v.tempoS) : null,
      melhoresSetores: (v.setoresS || []).slice(),
      voltaIdealS: idealS,
      referencia: {
        ...ref0,
        n: v.n,
        tempoS: v.tempoS,
        nome: "comparação · " + marca.rotulo,
        idealS,
        idealComo: lista.length ? "trechos" : null,
        trechos: trechosRef,
        volta: v,
        externa,
        comparacao: marca
      },
      trechos: {
        ...tr0,
        melhoresS,
        voltaIdealS: idealS,
        perdasUltima: perdas,
        validas: { ...val0, melhoresS, voltaIdealS: idealS, perdasUltima: perdas }
      }
    };
  }
  function perdasDaUltima(ultimaTrechos, melhoresS, lista) {
    if (!ultimaTrechos) return [];
    return ultimaTrechos.map((m, i) => ({
      i: i + 1,
      nome: lista[i] ? lista[i].nome : "trecho " + (i + 1),
      difS: m && m.tempoS != null && melhoresS[i] != null ? r315(m.tempoS - melhoresS[i]) : null
    })).filter((x) => x.difS != null && x.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3);
  }
  function prepararComparacao({ volta, trecho = null, rotulo, sessao, mesmaSessao }) {
    if (!volta) return null;
    const v = mesmaSessao ? volta : { ...volta, chaveCache: "comparacao:" + (sessao || "") + ":" + volta.n };
    return { volta: v, trecho: trecho != null ? trecho : null, rotulo: rotulo || "V" + volta.n, sessao: sessao || null, mesmaSessao: !!mesmaSessao };
  }
  function comComparacao(cerebro2, comp) {
    if (!comp || !comp.volta) return cerebro2;
    return { ...cerebro2, snapshot: (nowMs) => aplicarComparacao(cerebro2.snapshot(nowMs), comp) };
  }

  // web/command-box/replay-tv.js
  var FIXTURES_DEV = { "21-06": "/web/command-box/fixtures/replay-hoje-2026-06-21.json" };
  var PULO_REMOTO_MS = 1e4;
  var BARRA_SOME_MS = 5e3;
  async function carregarSessaoReplay(id, { fetchFn = globalThis.fetch, baixarSessao: baixarSessao2 } = {}) {
    let linhas;
    if (FIXTURES_DEV[id]) {
      const j = await (await fetchFn(FIXTURES_DEV[id])).json();
      linhas = j && j.amostras || [];
    } else {
      const baixar = baixarSessao2 || (await Promise.resolve().then(() => (init_arquivo_sessoes(), arquivo_sessoes_exports))).baixarSessao;
      linhas = await baixar(id);
    }
    const relogio = relogioDaGravacao(linhas);
    const pts = pontosDaGravacao(linhas, relogio);
    const k = conferirKmh(pts);
    return { pontos: k.fator === 1 ? pts : pts.map((p) => ({ ...p, kmh: p.kmh == null ? null : p.kmh * k.fator })), aviso: k.aviso, relogio };
  }
  function fmtRel(s) {
    if (s == null || !isFinite(s)) return "—";
    const m = Math.floor(s / 60), r = s - m * 60;
    return m + ":" + (r < 10 ? "0" : "") + r.toFixed(1).replace(".", ",");
  }

  // web/command-box/replay-escolha.js
  var LIMITE_SESSOES = 200;
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var dd2 = (n) => (n < 10 ? "0" : "") + n;
  function fmtTempo(s, casas = 3) {
    if (s == null || !isFinite(s)) return "—";
    const m = Math.floor(s / 60), r = s - m * 60;
    const t = r.toFixed(casas).replace(".", ",");
    return m > 0 ? m + ":" + (r < 10 ? "0" : "") + t : t + " s";
  }
  function fmtDuracao(s) {
    if (s == null || !isFinite(s)) return "";
    const min = Math.round(s / 60);
    return min < 60 ? min + " min" : Math.floor(min / 60) + " h " + dd2(min % 60);
  }
  function mesesComSessao(dias) {
    return Array.from(new Set((dias || []).map((d) => d.dia.slice(0, 7)))).sort((a, b) => a < b ? 1 : -1);
  }
  function calendarioDoMes(anoMes, dias) {
    const [a, m] = anoMes.split("-").map(Number);
    const qtd = new Map((dias || []).map((d) => [d.dia, d.sessoes.length]));
    const primeiro = new Date(Date.UTC(a, m - 1, 1)).getUTCDay(), total = new Date(Date.UTC(a, m, 0)).getUTCDate();
    const casas = [];
    for (let i = 0; i < primeiro; i++) casas.push(null);
    for (let n = 1; n <= total; n++) {
      const dia = a + "-" + dd2(m) + "-" + dd2(n);
      casas.push({ dia, n, qtd: qtd.get(dia) || 0 });
    }
    while (casas.length % 7) casas.push(null);
    const semanas = [];
    for (let i = 0; i < casas.length; i += 7) semanas.push(casas.slice(i, i + 7));
    return { rotulo: MESES[m - 1] + " de " + a, semanas };
  }
  function rotuloDoPrincipal(p) {
    if (!p) return null;
    if (p.tipo === "stint") {
      const q = quandoDaSessao(p.sessao);
      return "Stint " + p.stint + (q ? " · " + q.diaRotulo + (/^\d/.test(q.hora) ? " " + q.hora : "") : "");
    }
    if (p.tipo === "volta") return rotuloDaVolta(p.sessao, p.volta);
    if (p.tipo === "trecho") return rotuloDaVolta(p.sessao, p.volta, p.trechoNome || "trecho " + p.trecho);
    return null;
  }

  // ios/p1fast-tv/tools/replay-do-app.js
  var MAX_SESSOES_EM_CACHE = 6;
  var SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
  var STATUS_LISTA = "buscando as sessões gravadas na nuvem…";
  function rotuloCurtoDoReplay(id) {
    const q = quandoDaSessao(id);
    if (!q) return "REPLAY";
    if (SESSOES_DEV[id]) return "REPLAY " + q.diaRotulo;
    return "REPLAY " + q.diaRotulo + " · " + q.hora;
  }
  var pedaco = (t, cor = null, negrito = false) => ({ t: String(t), cor, negrito });
  function barraDoReplay(replay, e, { rotuloComp = null, mexeuEm = -Infinity, agora = 0 } = {}) {
    const idx = replay.indice, T0 = idx.t0, DUR = Math.max(1, idx.tFim - idx.t0);
    const fr = (x) => Math.min(1, Math.max(0, (x - T0) / DUR));
    const vel = String(e.velocidade).replace(".", ",") + "×";
    const info = [];
    info.push([pedaco("REPLAY", "ouro", true), pedaco(" " + (e.tocando ? vel : "pausado"))]);
    info.push(e.volta ? [pedaco("Volta "), pedaco(e.volta.n, null, true), pedaco(" · "), pedaco(fmtRel(e.volta.decorridoS), null, true)] : [pedaco("fora de volta", "fraco")]);
    if (e.trecho) info.push([pedaco(e.trecho.nome)]);
    if (rotuloComp) info.push([pedaco("COMPARANDO COM " + rotuloComp, "comp")]);
    if (e.loop) info.push([pedaco("LOOP · " + e.loop.rotulo, "ouro")]);
    else if (e.marcaA != null) info.push([pedaco("A marcado · aperte A–B no fim do trecho", "ouro")]);
    if (e.reconstruindo != null) info.push([pedaco("preparando " + Math.round(e.reconstruindo * 100) + "%", "fraco")]);
    info.push([pedaco(fmtRel((e.t - T0) / 1e3) + " / " + fmtRel(DUR / 1e3) + (e.ajusteMs ? " · sinc. " + (e.ajusteMs > 0 ? "+" : "") + e.ajusteMs + " ms" : ""), "fraco")]);
    const tipo = e.loop && e.loop.tipo;
    return {
      some: e.tocando && e.reconstruindo == null && e.marcaA == null && agora - mexeuEm > BARRA_SOME_MS,
      tocando: !!e.tocando,
      velocidade: vel,
      loop: tipo || null,
      abMarcado: tipo === "ab" || e.marcaA != null,
      cursor: fr(e.t),
      loopFaixa: e.loop ? { a: fr(e.loop.a), b: fr(e.loop.b) } : null,
      marcaA: e.marcaA != null ? fr(e.marcaA) : null,
      info
    };
  }
  function marcasDoReplay(replay) {
    const idx = replay.indice, T0 = idx.t0, DUR = Math.max(1, idx.tFim - idx.t0);
    return idx.voltas.map((v) => ({ n: v.n, x: Math.min(1, Math.max(0, (v.inicioT - T0) / DUR)), descarte: !!v.descarte }));
  }
  function criarArquivoReplay({ criarCerebro, orcamentoMs = 60, relogio = () => Date.now(), incluirDev = false } = {}) {
    let fetchFn = null;
    let listar = null, carregar = null;
    let versao = 0;
    let ultimaLista = null;
    const indices = /* @__PURE__ */ new Map();
    let S = null;
    let rp = null;
    let geracao = 0, mexeuEm = -Infinity;
    const mudou = () => {
      versao++;
    };
    function ligar(f) {
      fetchFn = f;
      listar = () => listarSessoes({ limite: LIMITE_SESSOES, fetch: fetchFn });
      carregar = (id) => carregarSessaoReplay(id, { fetchFn, baixarSessao: (sid) => baixarSessao(sid, { fetch: fetchFn }) });
    }
    const emUso = () => new Set([
      S && S.sessao,
      S && S.compSessao,
      S && S.comp && S.comp.sessao,
      rp && rp.principal.sessao,
      rp && rp.comp && rp.comp.sessao
    ].filter(Boolean));
    function caberNoCache() {
      const uso = emUso();
      for (const id of Array.from(indices.keys())) {
        if (indices.size <= MAX_SESSOES_EM_CACHE) break;
        if (!uso.has(id) && indices.get(id) !== "carregando") indices.delete(id);
      }
    }
    const indiceDe = (id) => {
      const x = indices.get(id);
      return x && x !== "carregando" && !x.erro ? x : null;
    };
    const statusBaixando = (id) => {
      const q = quandoDaSessao(id);
      return "baixando a sessão " + (q ? q.diaRotulo + " " + q.hora : id) + "…";
    };
    function pedirIndice(id) {
      if (!id || !S) return;
      if (indices.get(id) === "carregando") {
        S.status = statusBaixando(id);
        S.erro = false;
        mudou();
        return;
      }
      if (indices.has(id)) return;
      buscarIndice(id);
    }
    const chegando = /* @__PURE__ */ new Map();
    function buscarIndice(id) {
      if (id && chegando.has(id)) return chegando.get(id);
      if (!id || indices.has(id)) return Promise.resolve();
      indices.set(id, "carregando");
      caberNoCache();
      if (S) {
        S.status = statusBaixando(id);
        S.erro = false;
      }
      mudou();
      const busca = Promise.resolve().then(() => carregar(id)).then((r) => {
        const pontos = r && r.pontos || [];
        if (!pontos.length) throw new Error("sessão sem pontos de GPS");
        const indice = indexarSessao(pontos, criarCerebro);
        indices.set(id, { indice, stints: stintsDaSessao(indice), melhor: melhorVoltaDoIndice(indice), pontos });
        caberNoCache();
        if (S) {
          S.status = "";
          S.erro = false;
          if (S.comp && S.comp.sessao === id) S.comp = ajustarComparacao(S.principal, S.comp, indice) || S.comp;
          if (S.principal && S.principal.sessao === id && S.principal.tipo === "trecho" && !S.principal.trechoNome) {
            const v = indice.voltas.find((x) => x.n === S.principal.volta), tr = v && trechosDaVolta(v).find((x) => x.i === S.principal.trecho);
            if (tr) S.principal = { ...S.principal, trechoNome: tr.nome };
          }
        }
        mudou();
      }).catch((e) => {
        indices.set(id, { erro: String(e && e.message || e) });
        if (S && (S.sessao === id || S.compSessao === id)) {
          S.status = "não deu para abrir a sessão: " + String(e && e.message || e);
          S.erro = true;
        }
        mudou();
      }).then(() => {
        chegando.delete(id);
      });
      chegando.set(id, busca);
      return busca;
    }
    function preCarregar() {
      if (!listar) return Promise.resolve(0);
      return Promise.resolve().then(() => ultimaLista || listar().then((l) => ultimaLista = sessoesPorData(l, { incluirDev }))).then((dias2) => {
        const d = dias2 && dias2[0];
        const ids = d ? d.sessoes.filter((s) => !s.dev).map((s) => s.id).reverse().slice(0, MAX_SESSOES_EM_CACHE - 2) : [];
        return ids.reduce((p, id) => p.then(() => buscarIndice(id)), Promise.resolve()).then(() => ids.filter((id) => indiceDe(id)).length);
      }).catch(() => 0);
    }
    function escolherDia(dia) {
      S.dia = dia;
      S.mes = dia.slice(0, 7);
      const d = S.dias.find((x) => x.dia === dia);
      if (d && d.sessoes.length === 1) escolherSessao(d.sessoes[0].id);
      else if (d && !d.sessoes.some((s) => s.id === S.sessao)) {
        S.sessao = null;
      }
    }
    function escolherSessao(id) {
      if (S.sessao !== id) {
        S.sessao = id;
        S.principal = null;
        S.voltaFoco = null;
        S.comp = null;
      }
      const q = quandoDaSessao(id);
      if (q) {
        S.dia = q.dia;
        S.mes = q.dia.slice(0, 7);
      }
      if (!S.compSessao) {
        S.compSessao = id;
        S.compDia = q ? q.dia : null;
      }
      pedirIndice(id);
    }
    function mudarPrincipal(p) {
      S.principal = p;
      const ic = indiceDe(S.compSessao);
      S.comp = ajustarComparacao(p, S.comp, ic && ic.indice);
    }
    function abrir() {
      if (!listar) throw new Error("arquivo sem GET: chame ligar(fetch) antes");
      for (const [id, x] of Array.from(indices)) if (x && x.erro) indices.delete(id);
      S = {
        dias: [],
        mes: null,
        dia: null,
        sessao: null,
        principal: null,
        voltaFoco: null,
        compDia: null,
        compSessao: null,
        comp: null,
        status: STATUS_LISTA,
        erro: false,
        emReplay: !!rp
      };
      if (rp) {
        const p = rp.principal;
        S.sessao = p.sessao;
        S.principal = { ...p };
        S.voltaFoco = p.volta != null ? p.volta : null;
        const q = quandoDaSessao(p.sessao);
        if (q) {
          S.dia = q.dia;
          S.mes = q.dia.slice(0, 7);
        }
        S.comp = rp.comp ? { ...rp.comp } : null;
        S.compSessao = rp.comp ? rp.comp.sessao : p.sessao;
        const qc = quandoDaSessao(S.compSessao);
        S.compDia = qc ? qc.dia : null;
        pedirIndice(S.sessao);
        pedirIndice(S.compSessao);
      }
      if (ultimaLista) {
        S.dias = ultimaLista;
        S.status = "";
        if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
      }
      const meu = S;
      mudou();
      return Promise.resolve().then(() => listar()).then((lista) => {
        if (S !== meu) return;
        S.dias = ultimaLista = sessoesPorData(lista, { incluirDev });
        if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
        if (S.status === STATUS_LISTA) S.status = "";
        if (!S.dias.length) {
          S.status = "nenhuma sessão gravada na nuvem";
          S.erro = true;
        }
      }).catch((e) => {
        if (S !== meu) return;
        if (!ultimaLista) {
          S.dias = sessoesPorData([], { incluirDev });
          if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
        }
        S.status = "não deu para ler a lista da nuvem: " + String(e && e.message || e);
        S.erro = true;
      }).then(() => {
        mudou();
        return true;
      });
    }
    function fechar() {
      S = null;
      mudou();
    }
    function acao(a, v, n, i) {
      if (!S) return false;
      if (a === "mes" && v) S.mes = v;
      else if (a === "dia") escolherDia(v);
      else if (a === "sessao") escolherSessao(v);
      else if (a === "stint") {
        mudarPrincipal({ tipo: "stint", sessao: S.sessao, stint: +n });
        S.voltaFoco = null;
      } else if (a === "volta") {
        mudarPrincipal({ tipo: "volta", sessao: S.sessao, volta: +n });
        S.voltaFoco = +n;
      } else if (a === "trecho") {
        const ix = indiceDe(S.sessao), vv = ix && ix.indice.voltas.find((x) => x.n === +n);
        const tr = vv && trechosDaVolta(vv).find((x) => x.i === +i);
        mudarPrincipal({ tipo: "trecho", sessao: S.sessao, volta: +n, trecho: +i, trechoNome: tr ? tr.nome : null });
      } else if (a === "sem-comp") S.comp = null;
      else if (a === "comp-dia") {
        S.compDia = v;
        const d = S.dias.find((x) => x.dia === v);
        if (d && !d.sessoes.some((s) => s.id === S.compSessao)) S.compSessao = d.sessoes.length === 1 ? d.sessoes[0].id : null;
        pedirIndice(S.compSessao);
      } else if (a === "comp-sessao") {
        S.compSessao = v;
        pedirIndice(v);
      } else if (a === "comp-volta") {
        const ic = indiceDe(S.compSessao), l = ic && linhasDaComparacao(S.principal, S.compSessao, ic.indice).find((x) => x.n === +n);
        if (l && l.ok) S.comp = l.comp;
      } else return false;
      mudou();
      return true;
    }
    function marcaDaVolta(v, melhor) {
      return v.descarte ? { t: v.descarte, cor: "fraco" } : v.n === melhor ? { t: "melhor", cor: "ouro" } : null;
    }
    function vistaData() {
      const col = { titulo: "1 · Data", aviso: null, mes: null, semana: SEMANA, semanas: [], sessoesDe: null, avisoSessoes: null, sessoes: [] };
      if (!S.dias.length) {
        col.aviso = S.erro ? "sem lista de sessões" : "carregando…";
        return col;
      }
      const meses = mesesComSessao(S.dias);
      if (!S.mes) S.mes = meses[0];
      const i = meses.indexOf(S.mes), cal = calendarioDoMes(S.mes, S.dias);
      col.mes = { rotulo: cal.rotulo, anterior: meses[i + 1] || null, proximo: i > 0 ? meses[i - 1] : null };
      col.semanas = cal.semanas.map((sem) => sem.map((c) => c ? { n: c.n, dia: c.dia, qtd: c.qtd, marcado: c.dia === S.dia } : null));
      const d = S.dias.find((x) => x.dia === S.dia);
      col.sessoesDe = d ? d.diaRotulo : null;
      if (!d) col.avisoSessoes = "clique num dia dourado do calendário";
      else col.sessoes = d.sessoes.map((s) => ({ id: s.id, hora: s.hora, sub: s.dev ? "repositório" : fmtDuracao(s.duracaoS), marcado: s.id === S.sessao }));
      return col;
    }
    function vistaTocar() {
      const col = { titulo: "2 · Tocar", aviso: null, dica: null, stints: [], semVoltas: false, trechos: null };
      const ix = indiceDe(S.sessao), est = indices.get(S.sessao);
      if (!S.sessao) {
        col.aviso = "escolha a data e a sessão";
        return col;
      }
      if (!ix) {
        col.aviso = est && est.erro ? "sessão indisponível: " + est.erro : "baixando e lendo a sessão…";
        return col;
      }
      const p = S.principal, voltaSel = p && (p.tipo === "volta" || p.tipo === "trecho") ? p.volta : null;
      const foco = S.voltaFoco != null ? S.voltaFoco : voltaSel;
      col.dica = "clique num stint, numa volta ou, embaixo, num trecho da volta";
      col.semVoltas = !ix.stints.length;
      col.stints = ix.stints.map((st) => ({
        k: st.k,
        titulo: "Stint " + st.k,
        sub: st.voltas.length + (st.voltas.length > 1 ? " voltas" : " volta") + " · " + st.validas + (st.validas === 1 ? " válida" : " válidas") + " · " + fmtTempo(st.tempoS, 1) + (st.temParada ? " · com parada" : ""),
        marcado: !!p && p.tipo === "stint" && p.stint === st.k,
        voltas: st.voltas.map((n) => ix.indice.voltas.find((x) => x.n === n)).filter(Boolean).map((v) => ({ n: v.n, tempo: fmtTempo(v.tempoS), marca: marcaDaVolta(v, ix.melhor), marcado: !!p && p.tipo === "volta" && p.volta === v.n }))
      }));
      const vf = foco != null ? ix.indice.voltas.find((x) => x.n === foco) : null;
      col.trechos = { voltaN: vf ? vf.n : null, aviso: null, itens: [] };
      if (!vf) col.trechos.aviso = "escolha uma volta para ver os trechos dela";
      else {
        const trs = trechosDaVolta(vf);
        if (!trs.length) col.trechos.aviso = "esta volta não tem trechos marcados";
        col.trechos.itens = trs.map((tr) => ({
          i: tr.i,
          nome: tr.nome,
          tempo: fmtTempo(tr.tempoS, 2),
          marcado: !!p && p.tipo === "trecho" && p.volta === vf.n && p.trecho === tr.i
        }));
      }
      return col;
    }
    function vistaComp() {
      const p = S.principal, tipo = tipoDaComparacao(p);
      const col = { titulo: "3 · Comparar com", tipo, regra: null, semComp: !S.comp, dias: [], sessoes: [], aviso: null, voltas: [] };
      col.regra = !tipo ? [pedaco("escolha primeiro o que vai tocar")] : tipo === "volta" ? [pedaco((p.tipo === "stint" ? "o stint inteiro" : "a volta") + " se compara com "), pedaco("uma volta inteira", "comp", true), pedaco(", de qualquer dia")] : [pedaco("o trecho se compara com "), pedaco("o mesmo trecho" + (p.trechoNome ? " (" + p.trechoNome + ")" : ""), "comp", true), pedaco(" em outra volta")];
      if (!tipo) return col;
      col.dias = S.dias.map((d2) => ({ dia: d2.dia, rotulo: d2.diaRotulo, marcado: d2.dia === S.compDia }));
      const d = S.dias.find((x) => x.dia === S.compDia);
      if (d && d.sessoes.length > 1) col.sessoes = d.sessoes.map((s) => ({ id: s.id, hora: s.hora, marcado: s.id === S.compSessao }));
      const ic = indiceDe(S.compSessao), est = indices.get(S.compSessao);
      if (!S.compSessao || d && !d.sessoes.some((s) => s.id === S.compSessao)) col.aviso = "escolha a sessão da comparação";
      else if (!ic) col.aviso = est && est.erro ? "sessão indisponível" : "baixando e lendo a sessão…";
      else col.voltas = linhasDaComparacao(p, S.compSessao, ic.indice).map((l) => ({
        n: l.n,
        tempo: tipo === "trecho" ? fmtTempo(l.trecho && l.trecho.tempoS, 2) : fmtTempo(l.tempoS),
        marca: l.descarte ? { t: l.descarte, cor: "fraco" } : l.melhor ? { t: "melhor", cor: "ouro" } : null,
        marcado: !!S.comp && S.comp.sessao === S.compSessao && S.comp.volta === l.n,
        ok: l.ok,
        motivo: l.motivo
      }));
      return col;
    }
    function vistaPe() {
      const p = S.principal, c = S.comp;
      let motivo = null;
      if (!p) motivo = "escolha um stint, uma volta ou um trecho";
      else if (c) {
        const j = comparacaoAceita(p, c);
        if (!j.ok) motivo = j.motivo;
      }
      return {
        tocar: rotuloDoPrincipal(p),
        comparar: c ? rotuloDaVolta(c.sessao, c.volta, c.trecho != null ? c.trechoNome || "trecho " + c.trecho : null) : null,
        motivo,
        podeReplay: !!p && !motivo,
        aoVivo: S.emReplay
      };
    }
    function vista() {
      if (!S) return null;
      return {
        versao,
        titulo: "REPLAY · ESCOLHER",
        status: S.status || "",
        erro: !!S.erro,
        data: vistaData(),
        tocar: vistaTocar(),
        comp: vistaComp(),
        pe: vistaPe()
      };
    }
    function iniciar() {
      if (!S || !S.principal) return { ok: false, motivo: "escolha um stint, uma volta ou um trecho", aviso: null };
      const p = { ...S.principal }, pedido = S.comp ? { ...S.comp } : null;
      if (pedido) {
        const j = comparacaoAceita(p, pedido);
        if (!j.ok) return { ok: false, motivo: j.motivo, aviso: null };
      }
      const ix = indiceDe(p.sessao);
      if (!ix) return { ok: false, motivo: "a sessão ainda está baixando", aviso: null };
      let comparacao = null, aviso = null;
      if (pedido) {
        const ic = indiceDe(pedido.sessao);
        if (!ic) return { ok: false, motivo: "a sessão da comparação ainda está baixando", aviso: null };
        try {
          const mesma = pedido.sessao === p.sessao;
          const v = voltaDaGravacao(ic.pontos, criarCerebro, pedido.volta);
          let nomeTrecho = pedido.trecho != null ? "trecho " + pedido.trecho : null;
          if (pedido.trecho != null) {
            const tr = ix.indice.voltas.map((x) => x.trechos.find((y) => y.i === pedido.trecho)).find(Boolean);
            if (tr && tr.nome) nomeTrecho = tr.nome;
          }
          if (v) comparacao = prepararComparacao({
            volta: v,
            trecho: pedido.trecho,
            sessao: pedido.sessao,
            mesmaSessao: mesma,
            rotulo: rotuloDaVolta(pedido.sessao, pedido.volta, nomeTrecho)
          });
          else aviso = "comparação: a volta " + pedido.volta + " não existe nesta sessão";
        } catch (e) {
          aviso = "comparação indisponível: " + String(e && e.message || e);
        }
      }
      const criarDaTela = comparacao ? () => comComparacao(criarCerebro(), comparacao) : criarCerebro;
      const volta = p.volta != null ? p.volta : void 0;
      const trecho = p.trecho != null ? p.trecho : void 0;
      const stint = p.stint != null ? p.stint : void 0;
      const replay = criarReplay({ pontos: ix.pontos, criarCerebro: criarDaTela, indice: ix.indice, orcamentoMs, volta, trecho, stint });
      replay.tocar();
      for (let k = 0; k < 2e3 && replay.passo(0).reconstruindo != null; k++) {
      }
      rp = {
        replay,
        principal: p,
        comp: comparacao ? pedido : null,
        rotuloComp: comparacao ? comparacao.rotulo : null,
        rotuloCurto: rotuloCurtoDoReplay(p.sessao),
        geracao: ++geracao
      };
      mexeuEm = relogio();
      S = null;
      mudou();
      return { ok: true, motivo: null, aviso };
    }
    function tique(dtMs) {
      if (!rp) return null;
      const e = rp.replay.passo(Math.min(250, Math.max(0, +dtMs || 0)));
      return { estado: e, barra: barraDoReplay(rp.replay, e, { rotuloComp: rp.rotuloComp, mexeuEm, agora: relogio() }) };
    }
    function comando(a) {
      if (!rp) return false;
      const r = rp.replay;
      mexeuEm = relogio();
      if (a === "anterior") r.voltaAnterior();
      else if (a === "menos") r.pular(-PULO_MS);
      else if (a === "tocar" || a === "alternar") r.alternar();
      else if (a === "mais") r.pular(PULO_MS);
      else if (a === "proxima") r.proximaVolta();
      else if (a === "velocidade") {
        const antes = r.estado().velocidade;
        if (r.mudarVelocidade(1) === antes) r.mudarVelocidade(-99);
      } else if (a === "vel-menos") r.mudarVelocidade(-1);
      else if (a === "vel-mais") r.mudarVelocidade(1);
      else if (a === "loop-trecho") r.loopTrecho();
      else if (a === "loop-volta") r.loopVolta();
      else if (a === "ab") r.marcarAB();
      else if (a === "remoto-menos") r.pular(-PULO_REMOTO_MS);
      else if (a === "remoto-mais") r.pular(PULO_REMOTO_MS);
      else if (a === "mexeu") {
      } else return false;
      return true;
    }
    function sair() {
      rp = null;
      mudou();
    }
    function dias() {
      if (ultimaLista) return Promise.resolve(ultimaLista);
      if (!listar) return Promise.reject(new Error("arquivo sem GET: chame ligar(fetch) antes"));
      return listar().then((l) => ultimaLista = sessoesPorData(l, { incluirDev }));
    }
    function sessaoInteira(id) {
      return buscarIndice(id).then(() => {
        const ix = indiceDe(id);
        return ix ? sessaoInteiraDoIndice(ix.indice, ix.pontos, criarCerebro) : null;
      });
    }
    return {
      ligar,
      abrir,
      fechar,
      acao,
      vista,
      iniciar,
      tique,
      comando,
      sair,
      preCarregar,
      dias,
      sessaoInteira,
      /** O replay tocando agora (ou null): { replay, principal, comp, rotuloComp, rotuloCurto, geracao }. */
      atual: () => rp,
      marcas: () => rp ? marcasDoReplay(rp.replay) : [],
      versao: () => versao,
      /** Para a prova: o que está no cache (id → 'carregando' | 'erro' | 'pronto'). */
      cache: () => Object.fromEntries(Array.from(indices, ([id, x]) => [id, x === "carregando" ? x : x.erro ? "erro" : "pronto"]))
    };
  }

  // web/command-box/cerebro/ponto-recente.js
  var PONTO_RECENTE_MAX_SESSOES = 8;
  var PONTO_RECENTE_MAX_DIAS = 3;
  var PONTO_RECENTE_VALIDADE_MS = 10 * 60 * 1e3;
  var PONTO_RECENTE_ERRO_MS = 30 * 1e3;
  function diasDoPontoRecente(dias, maxDias = PONTO_RECENTE_MAX_DIAS, maxSessoes = PONTO_RECENTE_MAX_SESSOES) {
    const out = [];
    for (const d of dias || []) {
      const ids = (d && d.sessoes || []).filter((s) => s && s.id && !s.dev).map((s) => s.id);
      if (ids.length) out.push({ dia: d.dia, diaRotulo: d.diaRotulo, ids: ids.slice(-Math.max(1, maxSessoes)) });
      if (out.length >= maxDias) break;
    }
    return out;
  }
  function rotuloDoPontoRecente(ids) {
    const lista = Array.isArray(ids) ? ids : [ids];
    const q = quandoDaSessao(lista[lista.length - 1]);
    if (!q) return String(lista[lista.length - 1] || "");
    return lista.length > 1 ? "DIA " + q.diaRotulo + " · " + lista.length + " sessões" : "SESSÃO " + q.diaRotulo + (/^\d/.test(q.hora) ? " · " + q.hora : "");
  }
  var temConta = (P) => !!(P && P.ok && Array.isArray(P.trechos) && P.trechos.length);
  function criarPontoRecente({
    dias,
    sessaoInteira,
    pacoteDoDia,
    relogio = () => Date.now(),
    maxDias = PONTO_RECENTE_MAX_DIAS,
    maxSessoes = PONTO_RECENTE_MAX_SESSOES,
    validadeMs = PONTO_RECENTE_VALIDADE_MS
  } = {}) {
    let e = { versao: 0, fase: "parado", pacote: null, sessao: null, sessoes: null, rotulo: null, motivo: null };
    let emCurso = null, quando = -Infinity;
    const trocar = (novo2) => {
      e = { ...e, ...novo2, versao: e.versao + 1 };
    };
    function procurar() {
      quando = relogio();
      if (!e.pacote) trocar({ fase: "procurando", motivo: null });
      const tentados = [];
      emCurso = Promise.resolve().then(() => dias()).then((ds) => {
        const lista = diasDoPontoRecente(ds, maxDias, maxSessoes);
        if (!lista.length) return null;
        return lista.reduce((p, d) => p.then((achou) => {
          if (achou) return achou;
          tentados.push(d.dia);
          const sis = [];
          return d.ids.reduce((q, id) => q.then(() => Promise.resolve().then(() => sessaoInteira(id)).catch(() => null).then((si) => {
            sis.push(si && si.cerebro ? si : null);
          })), Promise.resolve()).then(() => {
            const P = pacoteDoDia(sis);
            if (!temConta(P)) return null;
            const usadas = P.dia && Array.isArray(P.dia.de) ? P.dia.de.map((k) => d.ids[k]).filter(Boolean) : d.ids.filter((id, k) => !!sis[k]);
            return { ids: usadas.length ? usadas : d.ids, P };
          });
        }), Promise.resolve(null));
      }).then((achou) => {
        if (achou) {
          if (achou.P !== e.pacote) trocar({
            fase: "pronto",
            pacote: achou.P,
            sessao: achou.ids[achou.ids.length - 1],
            sessoes: achou.ids,
            rotulo: rotuloDoPontoRecente(achou.ids),
            motivo: null
          });
        } else if (!e.pacote) {
          trocar({ fase: "nada", motivo: tentados.length ? "nenhum dos " + tentados.length + " dias gravados mais recentes tem volta medida" : "nenhuma sessão gravada na nuvem" });
        }
      }).catch((err) => {
        if (!e.pacote) trocar({ fase: "erro", motivo: "não deu para ler as sessões gravadas: " + String(err && err.message || err) });
      }).then(() => {
        emCurso = null;
      });
      return emCurso;
    }
    return {
      /** Começa (ou refaz, passada a validade) a procura. Chamar à vontade: só uma procura por vez. */
      pedir() {
        if (emCurso) return emCurso;
        const espera = e.fase === "erro" ? Math.min(validadeMs, PONTO_RECENTE_ERRO_MS) : validadeMs;
        if (e.fase !== "parado" && relogio() - quando < espera) return Promise.resolve();
        return procurar();
      },
      /** { versao, fase, rotulo, sessao, motivo, pacote? } — o pacote só vem quando a versão é outra que `versaoVista`. */
      ler(versaoVista) {
        const base = { versao: e.versao, fase: e.fase, rotulo: e.rotulo, sessao: e.sessao, sessoes: e.sessoes, motivo: e.motivo };
        return versaoVista === e.versao ? base : { ...base, pacote: e.pacote };
      },
      estado: () => e
    };
  }

  // web/command-box/cerebro/ponto-escolhido.js
  var TODAS_MAX_SESSOES = 60;
  function opcoesDeData(dias) {
    const out = [];
    for (const d of dias || []) {
      const n = (d && d.sessoes || []).filter((s) => s && s.id && !s.dev).length;
      if (n) out.push({ dia: d.dia, diaRotulo: d.diaRotulo, n });
    }
    return out;
  }
  function sessoesDaEscolha(dias, escolha, max = TODAS_MAX_SESSOES) {
    const ids = (d2) => (d2 && d2.sessoes || []).filter((s) => s && s.id && !s.dev).map((s) => s.id);
    if (escolha === "todas") {
      const todas = [];
      for (const d2 of (dias || []).slice().reverse()) todas.push(...ids(d2));
      return todas.slice(-Math.max(1, max));
    }
    const m = /^dia:(.+)$/.exec(String(escolha || ""));
    if (!m) return [];
    const d = (dias || []).find((x) => x && x.dia === m[1]);
    return d ? ids(d) : [];
  }
  function rotuloDaEscolha(escolha, ids) {
    const lista = (ids || []).filter(Boolean);
    if (!lista.length) return "";
    const qs = lista.map(quandoDaSessao).filter(Boolean);
    if (escolha === "todas") {
      const nd = new Set(qs.map((q2) => q2.dia)).size;
      return "TODAS · " + lista.length + (lista.length === 1 ? " sessão" : " sessões") + " em " + nd + (nd === 1 ? " dia" : " dias");
    }
    const q = quandoDaSessao(lista[lista.length - 1]);
    if (!q) return String(lista[lista.length - 1]);
    return lista.length > 1 ? "DIA " + q.diaRotulo + " · " + lista.length + " sessões" : "SESSÃO " + q.diaRotulo + (/^\d/.test(q.hora) ? " · " + q.hora : "");
  }
  var temConta2 = (P) => !!(P && P.ok && Array.isArray(P.trechos) && P.trechos.length);
  function criarPontoEscolhido({ dias, sessaoInteira, paginaDe, pacoteDasPaginas, max = TODAS_MAX_SESSOES, aoMudar = () => {
  } } = {}) {
    let e = { versao: 0, escolha: null, fase: "parado", feitas: 0, total: 0, rotulo: null, motivo: null, pacote: null, datas: null };
    const guardadas = /* @__PURE__ */ new Map();
    let ds = null, dsEmCurso = null, vez = 0;
    const trocar = (novo2) => {
      e = { ...e, ...novo2, versao: e.versao + 1 };
      try {
        aoMudar();
      } catch (_) {
      }
    };
    function lerDias() {
      if (ds) return Promise.resolve(ds);
      if (!dsEmCurso) {
        dsEmCurso = Promise.resolve().then(() => dias()).then((x) => {
          ds = x || [];
          dsEmCurso = null;
          trocar({ datas: opcoesDeData(ds) });
          return ds;
        }).catch((err) => {
          dsEmCurso = null;
          throw err;
        });
      }
      return dsEmCurso;
    }
    function procurar(escolha) {
      const minha = ++vez;
      trocar({ escolha, fase: "procurando", feitas: 0, total: 0, rotulo: null, motivo: null, pacote: null });
      return lerDias().then((d) => {
        const ids = sessoesDaEscolha(d, escolha, max);
        if (minha !== vez) return;
        if (!ids.length) {
          trocar({ fase: "nada", motivo: "nenhuma sessão gravada " + (escolha === "todas" ? "no arquivo" : "nesta data") });
          return;
        }
        trocar({ total: ids.length });
        const paginas = [];
        return ids.reduce((q, id) => q.then(() => {
          if (minha !== vez) return;
          return Promise.resolve().then(() => sessaoInteira(id)).catch(() => null).then((si) => {
            paginas.push(si && si.cerebro ? paginaDe(si) : null);
            if (minha === vez) trocar({ feitas: paginas.length });
          });
        }), Promise.resolve()).then(() => {
          if (minha !== vez) return;
          const P = pacoteDasPaginas(paginas);
          if (!temConta2(P)) {
            trocar({ fase: "nada", motivo: "nenhuma volta medida " + (escolha === "todas" ? "nas sessões do arquivo" : "nas sessões desta data") });
            return;
          }
          const usadas = P.dia && Array.isArray(P.dia.de) ? P.dia.de.map((k) => ids[k]).filter(Boolean) : ids.filter((id, k) => !!paginas[k]);
          const rotulo = rotuloDaEscolha(escolha, usadas.length ? usadas : ids) + (escolha === "todas" && ids.length >= max ? " (as " + max + " mais recentes)" : "");
          guardadas.set(escolha, { P, rotulo });
          trocar({ fase: "pronto", pacote: P, rotulo });
        });
      }).catch((err) => {
        if (minha === vez) trocar({ fase: "erro", motivo: "não deu para ler as sessões gravadas: " + String(err && err.message || err) });
      });
    }
    return {
      /** Lê a lista de datas (uma vez). */
      pedirDatas() {
        return lerDias().catch(() => null);
      },
      /** escolha = 'dia:AAAA-MM-DD' | 'todas' | null (null = volta ao padrão da tela: ao vivo, replay ou o último dia). */
      pedir(escolha) {
        const q = escolha === "todas" || /^dia:/.test(String(escolha || "")) ? escolha : null;
        if (q === e.escolha && e.fase !== "erro") return Promise.resolve();
        if (!q) {
          vez++;
          trocar({ escolha: null, fase: "parado", feitas: 0, total: 0, rotulo: null, motivo: null, pacote: null });
          return Promise.resolve();
        }
        const g = guardadas.get(q);
        if (g) {
          vez++;
          trocar({ escolha: q, fase: "pronto", feitas: 0, total: 0, rotulo: g.rotulo, motivo: null, pacote: g.P });
          return Promise.resolve();
        }
        return procurar(q);
      },
      /** { versao, escolha, fase, feitas, total, rotulo, motivo, datas, pacote? } — o pacote só vem quando a versão é outra que `versaoVista`. */
      ler(versaoVista) {
        const base = { versao: e.versao, escolha: e.escolha, fase: e.fase, feitas: e.feitas, total: e.total, rotulo: e.rotulo, motivo: e.motivo, datas: e.datas };
        return versaoVista === e.versao ? base : { ...base, pacote: e.pacote };
      },
      estado: () => e
    };
  }
  function textoDaEscolha(L) {
    if (!L || !L.escolha) return "";
    if (L.fase === "procurando") return L.total ? "lendo " + Math.min(L.feitas + 1, L.total) + " de " + L.total + (L.total === 1 ? " sessão…" : " sessões…") : "procurando as sessões…";
    if (L.fase === "pronto") return L.rotulo || "";
    return L.motivo || "";
  }

  // web/command-box/cerebro/frenagem-outras-sessoes.js
  function rotuloDaSessao(id) {
    const q = quandoDaSessao(id);
    return q ? q.diaRotulo + (/^\d/.test(q.hora) ? " " + q.hora : "") : String(id);
  }
  function textoDasOutras(e) {
    if (!e || !e.pedido) return "";
    if (e.erro && !e.juntas.voltas) return "não deu para ler o arquivo: " + e.erro;
    const j = e.juntas;
    const base = j.voltas ? "mapa de calor: " + j.voltas + (j.voltas === 1 ? " passagem" : " passagens") + " de " + j.nSessoes + (j.nSessoes === 1 ? " sessão" : " sessões") : "nenhuma outra sessão do arquivo freou na pista" + (e.feitas ? " (" + e.feitas + (e.feitas === 1 ? " lida)" : " lidas)") : "");
    return e.carregando ? base + " · lendo " + (e.feitas + 1) + " de " + e.total + "…" : base;
  }
  function criarOutrasSessoes({
    listar,
    carregar,
    criarCerebro,
    max = OUTRAS_SESSOES_MAX,
    aoMudar = () => {
    },
    folga = () => new Promise((r) => setTimeout(r, 0))
  } = {}) {
    const extratos = /* @__PURE__ */ new Map();
    let pedido = false, carregando = false, feitas = 0, total = 0, erro = null, versao = 0, idAtual = null, juntas = null;
    const mudou = () => {
      versao++;
      juntas = null;
      try {
        aoMudar();
      } catch (_) {
      }
    };
    async function rodar() {
      carregando = true;
      erro = null;
      mudou();
      let ids = [];
      try {
        const lista = await listar();
        ids = (lista || []).map((s) => s.sessaoId || s.id).filter((id) => id && !SESSOES_DEV[id]).slice(0, max);
      } catch (e) {
        erro = String(e && e.message || e);
        carregando = false;
        mudou();
        return;
      }
      total = ids.length;
      feitas = 0;
      mudou();
      for (const id of ids) {
        if (!extratos.has(id)) {
          try {
            const r = await carregar(id);
            const pontos = r && r.pontos || [];
            const si = pontos.length ? indexarSessao(pontos, criarCerebro).sessaoInteira : null;
            const pacote = si ? criarFrenagemDaSessao().ler(si.cerebro, si.snap) : null;
            extratos.set(id, pacote && pacote.ok ? extratoFrenagem(pacote) : {});
          } catch (e) {
            extratos.set(id, {});
            erro = String(e && e.message || e);
          }
        }
        feitas++;
        mudou();
        await folga();
      }
      carregando = false;
      mudou();
    }
    return {
      /** Botão apertado: começa a carga (uma vez; apertar de novo só mostra o que já veio). idAtual = sessão na tela. */
      pedir(atual) {
        if (atual !== void 0 && atual !== idAtual) {
          idAtual = atual || null;
          mudou();
        }
        if (!pedido) {
          pedido = true;
          rodar();
        }
        return true;
      },
      /** Sessão que está na tela (ela não entra no mapa de calor). */
      usarAtual(atual) {
        if ((atual || null) !== idAtual) {
          idAtual = atual || null;
          mudou();
        }
      },
      /** { versao, pedido, carregando, feitas, total, erro, juntas: juntarOutrasSessoes(...) } */
      estado() {
        if (!juntas) juntas = juntarOutrasSessoes(Array.from(extratos, ([id, extrato]) => ({ id, rotulo: rotuloDaSessao(id), extrato })), idAtual);
        return { versao, pedido, carregando, feitas, total, erro, juntas };
      }
    };
  }

  // ios/p1fast-tv/tools/entrada-cerebro.js
  init_arquivo_sessoes();
  var VIEWBOX = [130, 110, 580, 660];
  var GIRO_ATELIER = { graus: -106, escala: 1.14, tx: 300, ty: -24, origem: [596.55, 580.11] };
  function matrizDoGiro(g) {
    const r = g.graus * Math.PI / 180, cs = Math.cos(r) * g.escala, sn = Math.sin(r) * g.escala;
    return [cs, sn, -sn, cs, cs * g.tx - sn * g.ty, sn * g.tx + cs * g.ty];
  }
  var cerebro = null;
  var sinal = null;
  var novo = null;
  var freadasSessao = null;
  var frenagemSessao = null;
  var pontoSessao = null;
  var leitorMotor = null;
  var blocos = null;
  var vigia = null;
  var leitorCambio = null;
  var ultimoSnap = null;
  var leitorEq = null;
  function casasDeFreada() {
    const fr = criarFrenagemDaSessao();
    return { frenagem: comVersao(fr), ponto: comVersaoECurva(criarPontoIdealDaSessao(fr), fr) };
  }
  var curvaDe = (pagina, FR, P) => pagina && FR && P ? curvaInteiraDoPacote(pagina, FR, P) : null;
  var playDe = (pagina, C) => pagina && C && Array.isArray(C.trechos) ? C.trechos.map((t) => playDoTrecho(pagina, t)) : null;
  var versaoFrenagem = 0;
  function comVersao(casa) {
    let visto = null, versao = 0;
    return {
      ler(cer, snap, versaoVista) {
        const p = casa.ler(cer, snap);
        if (p !== visto) {
          visto = p;
          versaoFrenagem += 1;
          versao = versaoFrenagem;
        }
        return versaoVista === versao ? { versao } : { versao, pacote: p };
      }
    };
  }
  function comVersaoECurva(casa, frCasa) {
    let visto = null, versao = 0, curva = null, play = null, pg = null;
    return {
      ler(cer, snap, versaoVista) {
        const p = casa.ler(cer, snap);
        if (p !== visto) {
          visto = p;
          versaoFrenagem += 1;
          versao = versaoFrenagem;
          pg = frCasa.pagina();
          curva = curvaDe(pg, frCasa.ler(cer, snap), p);
          play = playDe(pg, curva);
        }
        return versaoVista === versao ? { versao } : { versao, pacote: p, curva, play };
      },
      /** STINT LONGO (12/11, painel p1fast-50-voltas-0219): a Curva inteira desta versão com a VOLTA ANALISADA dentro da freada
       *  de cada curva (curvaComVolta, a MESMA da TV do navegador) e o PLAY dela. { versao, volta, mesma: true } quando a volta
       *  já está comparada (nada a trocar); { versao, volta, curva, play } quando entrou. */
      comVolta(volta) {
        if (!curva) return { versao, volta, mesma: true };
        const c2 = curvaComVolta(curva, volta);
        return c2 === curva ? { versao, volta, mesma: true } : { versao, volta, curva: c2, play: playDe(pg, c2) };
      }
    };
  }
  function reiniciar() {
    cerebro = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
    sinal = criarSinalTv();
    novo = criarFiltroRepetidos();
    freadasSessao = criarFreadasDaSessao();
    ({ frenagem: frenagemSessao, ponto: pontoSessao } = casasDeFreada());
    leitorMotor = criarLeitorMotor();
    leitorCambio = criarLeitorCambio();
    ultimoSnap = null;
    leitorEq = criarLeitorEquipamentos();
    blocos = criarCerebroTvBlocosGps();
    vigia = criarVigiaSessao();
  }
  function recomecarSessao() {
    cerebro = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
    freadasSessao = criarFreadasDaSessao();
    ({ frenagem: frenagemSessao, ponto: pontoSessao } = casasDeFreada());
    leitorMotor = criarLeitorMotor();
    leitorCambio = criarLeitorCambio();
    ultimoSnap = null;
    leitorEq.reiniciar();
    blocos = criarCerebroTvBlocosGps();
  }
  var planoLido;
  var historicoVel;
  reiniciar();
  var pedidosPlano = /* @__PURE__ */ new Map();
  var seqPlano = 0;
  var fetchPeloSwift = (pedir2) => (url, opts) => new Promise((resolve) => {
    const id = ++seqPlano;
    pedidosPlano.set(id, resolve);
    pedir2(id, url, JSON.stringify(opts && opts.headers || {}));
  });
  function lerPlano(carroId, pedir2, agoraIso) {
    if (typeof pedir2 !== "function") return Promise.resolve(false);
    const fetchFn = fetchPeloSwift(pedir2);
    return lerUltimoPlanoStint({ carroId, fetchFn, agoraIso: agoraIso || void 0 }).then((r) => {
      if (r) planoLido = r;
      return !!r;
    });
  }
  function lerHistorico(carroId, pedir2) {
    if (typeof pedir2 !== "function") return Promise.resolve(false);
    const fetchFn = fetchPeloSwift(pedir2);
    return lerHistoricoVelocidades({ carroId, fetchFn }).then((h) => {
      if (h) historicoVel = h;
      return !!h;
    });
  }
  function respostaPlano(id, status, corpo) {
    const resolve = pedidosPlano.get(id);
    if (!resolve) return false;
    pedidosPlano.delete(id);
    const ok = typeof status === "number" && status >= 200 && status < 300;
    resolve({ ok, status, json: () => Promise.resolve().then(() => JSON.parse(corpo)) });
    return true;
  }
  var num14 = (v) => typeof v === "number" && isFinite(v) ? v : null;
  var VIEWBOX_TV = [-81.3, 168.05, 972.6, 594.6];
  var FASE_NUM = { freio: 1, acel: 2, embalo: 3 };
  var xy2 = (p) => p && typeof p.x === "number" && typeof p.y === "number" ? { x: p.x, y: p.y } : null;
  var xys = (l) => Array.isArray(l) ? l.map(xy2).filter(Boolean) : [];
  function mapa(agoraMs) {
    return mapaDe(cerebro.snapshot(agoraMs));
  }
  function posicaoDe(cer, b, s) {
    const pos = b.posicao(s);
    if (pos && pos.ouro) {
      const tr = (s.trechos && s.trechos.lista || [])[pos.ouro.trecho - 1];
      pos.ouro = { ...pos.ouro, linha: linhaDoTrecho(tr, cer._fracChegada, SENTIDO_BRASILIA) };
    }
    return pos;
  }
  function mapaDe(s) {
    const at = s.voltaAtual;
    const lista = s.trechos && s.trechos.lista || [];
    const tr = s.trocas || {}, ts = s.traseira || {};
    return {
      trechoAtual: at && typeof at.trechoAtual === "number" ? at.trechoAtual : null,
      curvas: lista.filter((t) => t.tipo === "curva" && xy2(t.entrada) && xy2(t.saida)).map((t) => ({
        i: t.i,
        nome: t.nome,
        entrada: xy2(t.entrada),
        saida: xy2(t.saida),
        apice: xy2(t.apice),
        // curva com mais de um ápice (07/11): todos, para a tela desenhar uma cruz em cada
        apices: (Array.isArray(t.apices) && t.apices.length ? t.apices : [t.apice]).map(xy2).filter(Boolean)
      })),
      trocas: { volta: xys(tr.volta), ultima: xys(tr.ultima) },
      // o navegador não desenha triângulo nenhum sem giro no canal (`!ts.temGiro → ''`): a mesma regra sai pronta daqui
      traseira: ts.temGiro ? { volta: xys(ts.volta), ultima: xys(ts.ultima) } : { volta: [], ultima: [] },
      // freada desenhada (07/11): o MESMO desenho da TV do navegador no modo TV (só a volta em curso), pronto para pintar
      freadas: desenhoDasFreadas(s.mapa && s.mapa.freadas, { comUltima: false }),
      // barra da freada à esquerda do mapa (07/11): curva em foco, pisou/soltou/intensidade e a melhor passagem — pronta
      barraFreada: barraDaFreada(s)
    };
  }
  function quadro(agoraMs) {
    const s = cerebro.snapshot(agoraMs);
    ultimoSnap = s;
    const e = sinal.estado(agoraMs);
    return quadroDe(s, { codigo: e.codigo, texto: e.texto, sats: num14(e.sats) });
  }
  function quadroDe(s, selo) {
    const a = s.agora;
    const atual = s.voltaAtual;
    return {
      selo,
      fresco: !!s.fresco,
      carro: a && a.x != null ? { x: a.x, y: a.y, kmh: num14(a.kmh) } : null,
      kmh: a ? num14(a.kmh) : null,
      volta: atual ? { n: atual.n, decorridoS: num14(atual.decorridoS) } : null,
      ultima: s.ultimaVolta ? { n: s.ultimaVolta.n, tempoS: num14(s.ultimaVolta.tempoS) } : null,
      melhor: s.melhorVolta ? { n: s.melhorVolta.n, tempoS: num14(s.melhorVolta.tempoS) } : null,
      deltaUltimaS: num14(s.deltaUltimaS),
      // 07/11 (erro 2): o Δ é da última volta VÁLIDA (contra a melhor válida); deltaN diz qual é — a tela mostra quando
      // a última fechada não vale (box)
      deltaN: s.ultimaValidaN != null ? s.ultimaValidaN : null,
      nVoltas: s.voltas.length,
      kmSessao: num14(s.kmSessao),
      rastro: (s.mapa && s.mapa.volta || []).map((p) => [p.x, p.y, p.kmh == null ? -1 : p.kmh, FASE_NUM[p.fase] || 0])
    };
  }
  function freadas(agoraMs) {
    return freadasSessao.ler(cerebro, cerebro.snapshot(agoraMs));
  }
  var arquivo = criarArquivoReplay({ criarCerebro: () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }), orcamentoMs: 60 });
  var doReplay = null;
  function fonteDoReplay() {
    const rp = arquivo.atual();
    if (!rp) {
      doReplay = null;
      return null;
    }
    if (!doReplay || doReplay.geracao !== rp.geracao) {
      doReplay = {
        geracao: rp.geracao,
        blocos: criarCerebroTvBlocosGps(),
        freadas: criarFreadasDaSessao(),
        ...casasDeFreada(),
        leitor: criarLeitorMotor(),
        cambio: criarLeitorCambio()
      };
    }
    return { rp, cerebro: rp.replay.cerebro(), t: rp.replay.tCerebro(), ...doReplay };
  }
  var vistaJson = () => JSON.stringify(arquivo.vista());
  var pontoRecente = criarPontoRecente({
    dias: () => arquivo.dias(),
    sessaoInteira: (id) => arquivo.sessaoInteira(id),
    // guardarFontes (11/11): a Curva inteira do dia é feita com a MESMA página e a MESMA Frenagem do dia (fontesDoPontoDoDia),
    // como a TV do navegador — a tela única nasce delas
    pacoteDoDia: (sessoes) => pontoIdealDoDia(sessoes, { guardarFontes: true })
  });
  var frenagemEnxuta = (FR) => FR && Array.isArray(FR.trechos) ? { ...FR, trechos: FR.trechos.map((t) => ({ ...t, series: [] })) } : null;
  var curvasFeitas = /* @__PURE__ */ new WeakMap();
  function curvaDoDia(P) {
    if (!P) return { C: null, play: null, frenagem: null };
    let d = curvasFeitas.get(P);
    if (!d) {
      const FD = fontesDoPontoDoDia(P), C = FD ? curvaDe(FD.pagina, FD.frenagem, P) : null;
      d = { C, play: FD ? playDe(FD.pagina, C) : null, frenagem: FD ? frenagemEnxuta(FD.frenagem) : null };
      curvasFeitas.set(P, d);
    }
    return d;
  }
  var pontoEscolhido = criarPontoEscolhido({
    dias: () => arquivo.dias(),
    sessaoInteira: (id) => arquivo.sessaoInteira(id),
    paginaDe: paginaDaSessao,
    pacoteDasPaginas: (pgs) => pontoIdealDasPaginas(pgs, { guardarFontes: true })
  });
  var outrasFetch = null;
  var outras = null;
  var sessaoNaTela = () => {
    const rp = arquivo.atual();
    return rp && rp.principal && rp.principal.sessao || null;
  };
  globalThis.P1TV = {
    reiniciar,
    /** Estado da conexão com o canal: 'connecting' | 'online' | 'error' | 'off' (o selo usa). */
    conexao(s) {
      sinal.conexao(s);
    },
    /** Mensagem 'gps' do canal (payload em texto JSON, com ou sem `lote`). Devolve quantos pontos o cérebro aceitou. */
    gps(payloadJson, agoraMs) {
      let payload;
      try {
        payload = JSON.parse(payloadJson);
      } catch {
        return 0;
      }
      let aceitos = 0;
      for (const p of pontosDoGps(payload)) {
        if (!novo(p)) continue;
        if (vigia.ponto(p)) recomecarSessao();
        sinal.chegou(p, agoraMs);
        if (cerebro.feedGps(p)) aceitos += 1;
      }
      return aceitos;
    },
    /** Sessão em curso (erro 5): { dia, recomecos } em texto JSON — dia da pista do último ponto e quantas vezes recomeçou. */
    sessao() {
      return JSON.stringify(vigia.estado());
    },
    /** Freadas curva × volta em texto JSON (visão FRENAGEM; conta = cerebro-freadas.js, a mesma da TV do navegador). */
    freadas(agoraMs) {
      return JSON.stringify(freadas(agoraMs));
    },
    /** Visão FRENAGEM POR TRECHO (09/11): { versao, pacote? } em texto JSON — pacote = analisarFrenagemPorTrecho pela casa
     *  criarFrenagemDaSessao (a MESMA da TV do navegador); só vem quando a versão é diferente de `versaoVista`. */
    frenagem(agoraMs, versaoVista) {
      return JSON.stringify(frenagemSessao.ler(cerebro, cerebro.snapshot(agoraMs), versaoVista));
    },
    /** Visão PONTO IDEAL (09/11): { versao, pacote?, curva?, play? } em texto JSON — pacote = analisarPontoIdeal pela casa
     *  criarPontoIdealDaSessao (a MESMA da TV do navegador); curva (11/11) = a Curva inteira da tela única
     *  (curvaInteiraDoPacote sobre a mesma página e a mesma Frenagem); play (11/11) = playDoTrecho de cada curva da Curva
     *  inteira, na mesma ordem; todos só vêm quando a versão é diferente de `versaoVista`. */
    ponto(agoraMs, versaoVista) {
      return JSON.stringify(pontoSessao.ler(cerebro, cerebro.snapshot(agoraMs), versaoVista));
    },
    /** A Curva inteira (da última versão entregue pela porta `ponto` — a da sessão ao vivo, ou a do replay quando ele está
     *  ligado) com a VOLTA ANALISADA dentro da freada (12/11, stint de até 50 voltas): { versao, volta, mesma? , curva?, play? }. */
    curvaComVolta(volta) {
      const f = arquivo && arquivo.atual() ? fonteDoReplay() : null;
      return JSON.stringify((f ? f.ponto : pontoSessao).comVolta(Number(volta)));
    },
    /** As visões da TV na ordem dos botões (coluna da direita) — [{id, nome, tecla}] em texto JSON. */
    visoes() {
      return JSON.stringify(VISOES);
    },
    /** Mensagem 'sample' do canal (motor; payload em texto JSON). Só conta e guarda o último valor de cada canal. */
    amostra(payloadJson, agoraMs) {
      let s;
      try {
        s = JSON.parse(payloadJson);
      } catch {
        return false;
      }
      leitorEq.amostra(s, agoraMs);
      leitorCambio.amostra(s, agoraMs, ultimoSnap);
      return leitorMotor.amostra(s, agoraMs);
    },
    /** Visão MOTOR em texto JSON (pacoteMotor de cerebro-tv-visoes.js). */
    motor(agoraMs) {
      return JSON.stringify(pacoteMotor(cerebro.snapshot(agoraMs), leitorMotor.estado(), agoraMs));
    },
    /** Visão CÂMBIO em texto JSON (pacoteCambio de cerebro-tv-visoes.js; a conta da redução em cambio-reducoes.js). */
    cambio(agoraMs) {
      return JSON.stringify(pacoteCambio(cerebro.snapshot(agoraMs), leitorCambio.estado(agoraMs), leitorMotor.estado(), agoraMs));
    },
    /** Visão EQUIPAMENTOS em texto JSON (pacoteEquipamentos de cerebro-tv-equipamentos.js). videoJson = { codigo, texto }
     *  do selo do vídeo da Apple TV (estadoVideo de video-tv.js, a mesma casa da TV do navegador) ou "null". */
    equipamentos(agoraMs, videoJson) {
      let video = null;
      try {
        video = JSON.parse(videoJson || "null");
      } catch {
        video = null;
      }
      return JSON.stringify(pacoteEquipamentos({ snap: cerebro.snapshot(agoraMs), amostras: leitorEq.estado(), video, agoraMs, replay: false }));
    },
    /** PLACAS da visão EQUIPAMENTOS (22/11): onde cada placa fica na tela — a MESMA conta da TV do navegador
     *  (web/command-box/placas-equipamentos.js). entradaJson = { W, H, carro, evitar, itens, anterior, escala } em texto JSON;
     *  devolve { modo, placas, lados } em texto JSON ("null" se a entrada não for JSON). */
    arrumarPlacas(entradaJson) {
      let e;
      try {
        e = JSON.parse(entradaJson);
      } catch {
        return "null";
      }
      return JSON.stringify(arrumarPlacas(e || {}));
    },
    /** Visão SUSPENSÃO em texto JSON (pacoteSuspensao de cerebro-tv-visoes.js). */
    suspensao(agoraMs) {
      return JSON.stringify(pacoteSuspensao(cerebro.snapshot(agoraMs)));
    },
    /** VISÃO GERAL em texto JSON: o pacote dos blocos da TV do navegador (blocos.pacote(s, {plano}) — quadro das curvas,
     *  plano, faixa, posição, nuvem G, tempo pela força G, stint), sobre o MESMO snapshot que as outras portas leem. */
    blocos(agoraMs) {
      return JSON.stringify(blocos.pacote(cerebro.snapshot(agoraMs), { plano: planoLido, historicoVel }));
    },
    /** O que o mapa da visão geral desenha por cima do rastro (curvas, trocas, traseira) em texto JSON. */
    mapa(agoraMs) {
      return JSON.stringify(mapa(agoraMs));
    },
    /** Só a posição na pista (barra de baixo do mapa) — o compasso rápido do carro, como blocos.posicao da TV web. */
    posicao(agoraMs) {
      return JSON.stringify(posicaoDe(cerebro, blocos, cerebro.snapshot(agoraMs)));
    },
    /** Pede o último plano do stint do carro (Promise; o GET sai pelo `pedir` do Swift). */
    lerPlano,
    /** Resposta do GET pedido por lerPlano: status HTTP (0 = falhou a rede) e o corpo em texto. */
    respostaPlano,
    /** O plano lido agora, cru (undefined = ainda não leu) — para a prova e o rodapé. */
    planoLido() {
      return planoLido === void 0 ? "null" : JSON.stringify(planoLido);
    },
    /** Pede as voltas gravadas do carro na regulagem atual (Promise; os GETs saem pelo `pedir` do Swift). */
    lerHistorico,
    /** O histórico de velocidades lido agora (prova na bancada); "null" = ainda não leu. */
    historicoVel() {
      return historicoVel === void 0 ? "null" : JSON.stringify(historicoVel);
    },
    /** Quadro da tela em texto JSON (o Swift decodifica). */
    quadro(agoraMs) {
      return JSON.stringify(quadro(agoraMs));
    },
    /** Endereço da nuvem e chave PÚBLICA (anon) — a mesma da TV web (web/cockpit/supabase-config.js), sem 2ª cópia. */
    nuvem() {
      return JSON.stringify({ url: SUPABASE_URL, chave: SUPABASE_ANON_KEY });
    },
    /** Traçado da pista (pontos no espaço do viewBox) em texto JSON — o app desenha uma vez.
     *  viewBoxTv = o enquadramento do mapa no modo TV (x, y, largura, altura, no espaço JÁ girado; encaixe «meet»).
     *  giro = matriz CSS [a,b,c,d,e,f] + origem [x,y] do .track-transformed: ponto na tela =
     *  origem + [a c; b d]·(p − origem) + [e f]. Vale para pista, rastro e carro (como na TV web). */
    pista() {
      return JSON.stringify({
        viewBox: VIEWBOX,
        pontos: POLILINHA,
        viewBoxTv: VIEWBOX_TV,
        giro: { matriz: matrizDoGiro(GIRO_ATELIER), origem: GIRO_ATELIER.origem }
      });
    },
    /** Selo do bloco do vídeo (video-tv.js estadoVideo): fase 'conectando' | 'sem-ponte' | 'sala'; ultimoQuadroEm em ms
    *  do relógio do app (null = nunca teve imagem). Devolve { codigo, texto } em JSON. */
    video(fase, ultimoQuadroEm, agoraMs) {
      return JSON.stringify(estadoVideo2({ fase, ultimoQuadroEm: ultimoQuadroEm == null ? null : ultimoQuadroEm, agora: agoraMs }));
    },
    /** Próxima espera da religação do vídeo (video-tv.js proximaEspera: dobra, de 3 s a 60 s). */
    esperaVideo(ms) {
      return proximaEspera(ms);
    },
    // ── REPLAY POR DATA (só o motor de FUNDO chama estas portas) ──────────────────────────────────────────────────
    /** Liga o GET do arquivo da nuvem pelo `pedir` do Swift (a resposta volta por respostaPlano). */
    arquivoLigar(pedir2) {
      if (typeof pedir2 !== "function") return false;
      arquivo.ligar(fetchPeloSwift(pedir2));
      outrasFetch = fetchPeloSwift(pedir2);
      return true;
    },
    /** FRENAGEM, botão «todas as voltas» apertado: começa a carga das outras sessões (uma vez). false = arquivo não ligado. */
    frenagemOutrasPedir() {
      if (!outrasFetch) return false;
      if (!outras) {
        const f = outrasFetch;
        outras = criarOutrasSessoes({
          listar: () => listarSessoes({ limite: 60, fetch: f }),
          carregar: (id) => carregarSessaoReplay(id, { fetchFn: f, baixarSessao: (sid) => baixarSessao(sid, { fetch: f }) }),
          criarCerebro: () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }),
          folga: () => Promise.resolve()
        });
      }
      return outras.pedir(sessaoNaTela());
    },
    /** Mapa de calor: { versao, texto?, porTrecho? } em JSON — texto e pontos só quando a versão é outra que `versaoVista`;
     *  "null" = botão nunca apertado. A sessão do replay que está na tela não entra no mapa. */
    frenagemOutras(versaoVista) {
      if (!outras) return "null";
      outras.usarAtual(sessaoNaTela());
      const e = outras.estado();
      if (e.versao === versaoVista) return JSON.stringify({ versao: e.versao });
      return JSON.stringify({ versao: e.versao, texto: textoDasOutras(e), porTrecho: e.juntas.porTrecho });
    },
    /** Abre a janela «REPLAY · ESCOLHER» (com replay tocando, começa do que toca). Devolve a vista em JSON. */
    /** 09/11: no arranque do motor do arquivo, baixa e indexa as sessões do dia mais recente (a janela as abre na hora). */
    arquivoPreCarregar() {
      arquivo.preCarregar();
      return true;
    },
    /** 10/11: Ponto ideal sem conta ao vivo — começa (ou refaz, passados 10 min) a procura da sessão gravada mais recente. */
    pontoRecentePedir() {
      pontoRecente.pedir();
      return true;
    },
    /** { versao, fase, rotulo, sessao, motivo, pacote?, curva?, play? } em JSON — pacote (e a Curva inteira do dia e o PLAY de
     *  cada curva, 11/11) só quando a versão é outra que `versaoVista`. */
    pontoRecente(versaoVista) {
      const r = pontoRecente.ler(versaoVista == null || versaoVista < 0 ? null : versaoVista);
      if (!r.pacote) return JSON.stringify(r);
      const d = curvaDoDia(r.pacote);
      return JSON.stringify({ ...r, curva: d.C, play: d.play, frenagem: d.frenagem });
    },
    /** 11/11 ~23h: escolha da busca do Ponto ideal — 'dia:AAAA-MM-DD', 'todas' ou '' (só lê a lista de datas). */
    pontoEscolhaPedir(escolha) {
      const q = String(escolha || "");
      pontoEscolhido.pedirDatas();
      if (q) pontoEscolhido.pedir(q);
      return true;
    },
    /** { versao, escolha, fase, feitas, total, rotulo, motivo, datas, texto, pacote?, curva?, play?, frenagem? } em JSON — o
     *  pacote (com a Curva inteira, o PLAY e a Frenagem enxuta da escolha) só quando a versão é outra que `versaoVista`. */
    pontoEscolha(versaoVista) {
      const r = pontoEscolhido.ler(versaoVista == null || versaoVista < 0 ? null : versaoVista);
      const texto = textoDaEscolha(r);
      if (!r.pacote) return JSON.stringify({ ...r, texto });
      const d = curvaDoDia(r.pacote);
      return JSON.stringify({ ...r, texto, curva: d.C, play: d.play, frenagem: d.frenagem });
    },
    escolhaAbrir() {
      arquivo.abrir();
      return vistaJson();
    },
    /** Um clique da janela: a (mes|dia|sessao|stint|volta|trecho|sem-comp|comp-dia|comp-sessao|comp-volta), v texto,
     *  n número (volta, ou k do stint), i trecho. Devolve a vista em JSON. */
    escolhaAcao(a, v, n, i) {
      arquivo.acao(a, v == null ? null : String(v), n, i);
      return vistaJson();
    },
    /** A vista agora ("null" = janela fechada); vista.versao muda a cada mudança (download e índice chegam sozinhos). */
    escolhaVista() {
      return vistaJson();
    },
    escolhaFechar() {
      arquivo.fechar();
      return true;
    },
    /** Botão «Replay»: monta o replay com o que está escolhido. → { ok, motivo, aviso } em JSON. */
    escolhaReplay() {
      return JSON.stringify(arquivo.iniciar());
    },
    /** O replay tocando: { rotuloCurto, rotuloComp, principal, comp } em JSON, ou "null" (ao vivo). */
    replayAtual() {
      const rp = arquivo.atual();
      return rp ? JSON.stringify({ rotuloCurto: rp.rotuloCurto, rotuloComp: rp.rotuloComp, principal: rp.principal, comp: rp.comp, geracao: rp.geracao }) : "null";
    },
    /** Um quadro do replay: avança dtMs e devolve, sobre UM snapshot, a barra e o que `quais` pedir
     *  ('quadro,posicao,blocos,mapa,freadas,frenagem=<versão>,ponto=<versão>,motor,cambio,suspensao' — os MESMOS formatos das portas do ao vivo).
     *  "null" = sem replay. */
    replayTique(dtMs, quais) {
      const r = arquivo.tique(dtMs);
      const f = r && fonteDoReplay();
      if (!r || !f || f.t == null) return "null";
      const s = f.cerebro.snapshot(f.t);
      const q = String(quais || "").split(",");
      const out = { barra: r.barra, fim: !!r.estado.fim, tCerebro: f.t };
      if (r.estado.reconstruindo != null) return JSON.stringify(out);
      if (q.includes("quadro")) out.quadro = quadroDe(s, { codigo: "replay", texto: f.rp.rotuloCurto, sats: null });
      if (q.includes("posicao")) out.posicao = posicaoDe(f.cerebro, f.blocos, s);
      if (q.includes("blocos")) {
        const dia = (quandoDaSessao(f.rp.principal && f.rp.principal.sessao) || {}).dia || null;
        out.blocos = f.blocos.pacote(s, { plano: planoNoDia(planoLido, dia), historicoVel });
      }
      if (q.includes("mapa")) out.mapa = mapaDe(s);
      if (q.includes("freadas")) out.freadas = f.freadas.ler(f.cerebro, s);
      const fr = q.find((x) => x === "frenagem" || x.startsWith("frenagem="));
      if (fr) {
        const si = f.rp.replay.sessaoInteira ? f.rp.replay.sessaoInteira() : null;
        out.frenagem = f.frenagem.ler(si ? si.cerebro : f.cerebro, si ? si.snap : s, fr.includes("=") ? Number(fr.split("=")[1]) : null);
      }
      const pi = q.find((x) => x === "ponto" || x.startsWith("ponto="));
      if (pi) {
        const si = f.rp.replay.sessaoInteira ? f.rp.replay.sessaoInteira() : null;
        out.ponto = f.ponto.ler(si ? si.cerebro : f.cerebro, si ? si.snap : s, pi.includes("=") ? Number(pi.split("=")[1]) : null);
      }
      if (q.includes("motor")) out.motor = pacoteMotor(s, f.leitor.estado(), f.t);
      if (q.includes("cambio")) out.cambio = pacoteCambio(s, f.cambio.estado(f.t), f.leitor.estado(), f.t);
      if (q.includes("suspensao")) out.suspensao = pacoteSuspensao(s);
      if (q.includes("equipamentos")) out.equipamentos = pacoteEquipamentos({ snap: s, amostras: null, video: null, agoraMs: f.t, replay: true });
      return JSON.stringify(out);
    },
    /** Botão da barra ou do controle (anterior, menos, tocar, mais, proxima, velocidade, vel-menos, vel-mais, loop-trecho,
     *  loop-volta, ab, alternar, remoto-menos, remoto-mais, mexeu). */
    replayComando(acao) {
      return arquivo.comando(String(acao));
    },
    /** Marcas das voltas na linha do tempo do replay: [{ n, x, descarte }] em JSON. */
    replayMarcas() {
      return JSON.stringify(arquivo.marcas());
    },
    /** Sair do replay (Ao vivo). */
    replaySair() {
      arquivo.sair();
      doReplay = null;
      return true;
    },
    /** Plano do stint e histórico de velocidades lidos pelo motor da tela (texto JSON; "null" = não leu) — o replay usa os mesmos. */
    usarPlano(planoJson, historicoJson) {
      try {
        const p = JSON.parse(planoJson);
        if (p) planoLido = p;
      } catch {
      }
      try {
        const h = JSON.parse(historicoJson);
        if (h) historicoVel = h;
      } catch {
      }
      return true;
    }
  };
})();
